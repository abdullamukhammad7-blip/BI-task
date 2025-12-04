import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/api.js';
import useTranslation from '../i18n/useTranslation.js';
import useAuthStore from '../stores/authStore.js';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const isManager = ['company_admin', 'manager', 'dept_head'].includes(user?.role);

  const [project, setProject] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [newMilestone, setNewMilestone] = useState({ title: '', deadline: '', description: '' });
  
  const [showLinkTaskModal, setShowLinkTaskModal] = useState(false);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState(null);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.project);
      setMilestones(data.milestones);
    } catch (error) {
      console.error('Failed to load project', error);
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMilestone = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${id}/milestones`, newMilestone);
      setShowMilestoneModal(false);
      setNewMilestone({ title: '', deadline: '', description: '' });
      loadData();
    } catch (error) {
      console.error('Failed to create milestone', error);
      alert('Failed to create milestone');
    }
  };

  const handleUpdateMilestoneStatus = async (milestoneId, newStatus) => {
    try {
      await api.put(`/projects/milestones/${milestoneId}`, { status: newStatus });
      loadData();
    } catch (error) {
      console.error('Failed to update milestone', error);
    }
  };

  const handleOpenLinkTaskModal = async (milestoneId) => {
    setSelectedMilestoneId(milestoneId);
    setSelectedTaskIds([]);
    try {
      const [pendingRes, progressRes] = await Promise.all([
        api.get('/tasks?status=pending'),
        api.get('/tasks?status=in_progress')
      ]);
      setAvailableTasks([...(pendingRes.data.tasks || []), ...(progressRes.data.tasks || [])]);
      setShowLinkTaskModal(true);
    } catch (error) {
      console.error('Failed to load tasks', error);
    }
  };

  const handleLinkTasks = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/milestones/${selectedMilestoneId}/tasks`, { task_ids: selectedTaskIds });
      setShowLinkTaskModal(false);
      loadData();
    } catch (error) {
      console.error('Failed to link tasks', error);
      alert('Failed to link tasks');
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm(t('common.confirmDelete'))) return;
    try {
      await api.delete(`/projects/${id}`);
      navigate('/projects');
    } catch (error) {
      console.error('Failed to delete project', error);
      alert('Failed to delete project');
    }
  };

  if (loading) return <div className="p-6">{t('common.loading')}</div>;
  if (!project) return null;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-4">
        <Link to="/projects" className="text-slate-500 hover:text-slate-700 flex items-center gap-2 text-sm font-medium">
          &larr; {t('common.back')}
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-slate-800">{project.name}</h1>
              <span className={`text-xs px-2 py-1 rounded-full font-medium 
                ${project.status === 'active' ? 'bg-green-100 text-green-700' : 
                  project.status === 'completed' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                {t(`projects.status.${project.status}`)}
              </span>
            </div>
            <p className="text-slate-500">{project.description}</p>
          </div>
          {isManager && (
            <div className="flex gap-2">
              <button onClick={handleDeleteProject} className="text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                {t('projects.detail.deleteProject')}
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div>
            <div className="text-xs text-slate-400 mb-1">{t('projects.card.responsible')}</div>
            <div className="font-medium text-slate-700">{project.owner_name || '-'}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">{t('projects.card.deadline')}</div>
            <div className="font-medium text-slate-700">
              {project.deadline ? new Date(project.deadline).toLocaleDateString() : '-'}
            </div>
          </div>
          <div className="col-span-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-500">{t('projects.card.progress')}</span>
              <span className="font-medium text-brand-primary">{project.progress}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-brand-primary h-full rounded-full transition-all duration-500"
                style={{ width: `${project.progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-800">{t('projects.detail.milestones')}</h2>
        {isManager && (
          <button 
            onClick={() => setShowMilestoneModal(true)}
            className="text-sm text-brand-primary font-medium hover:bg-brand-primary/5 px-3 py-1.5 rounded-lg transition-colors"
          >
            + {t('projects.detail.addMilestone')}
          </button>
        )}
      </div>

      <div className="space-y-6 relative before:absolute before:left-6 before:top-0 before:bottom-0 before:w-0.5 before:bg-slate-200">
        {milestones.map((milestone) => (
          <div key={milestone.id} className="relative pl-16">
            {/* Timeline Dot */}
            <div 
              className={`absolute left-[21px] top-6 w-3 h-3 rounded-full border-2 bg-white z-10
                ${milestone.status === 'completed' ? 'border-green-500 bg-green-500' : 
                  milestone.status === 'in_progress' ? 'border-blue-500' : 'border-slate-300'}`} 
            />

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-slate-800">{milestone.title}</h3>
                  <div className="text-sm text-slate-500 mt-1">
                    {t('common.due')}: {milestone.deadline ? new Date(milestone.deadline).toLocaleDateString() : '-'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium
                    ${milestone.status === 'completed' ? 'bg-green-100 text-green-700' : 
                      milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                    {t(`projects.milestone.status.${milestone.status}`)}
                  </span>
                  {isManager && milestone.status !== 'completed' && (
                    <>
                      <button
                        onClick={() => handleOpenLinkTaskModal(milestone.id)}
                        className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-200 hover:bg-blue-100"
                      >
                        + {t('projects.milestone.linkTasks')}
                      </button>
                      <button
                        onClick={() => handleUpdateMilestoneStatus(milestone.id, 'completed')}
                        className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded border border-green-200 hover:bg-green-100"
                      >
                        ✓ {t('projects.milestone.markDone')}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {milestone.description && (
                <p className="text-sm text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg">
                  {milestone.description}
                </p>
              )}

              {/* Linked Tasks */}
              {milestone.tasks && milestone.tasks.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-50">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    {t('projects.milestone.tasks')}
                  </div>
                  <div className="space-y-2">
                    {milestone.tasks.map(task => (
                      <Link 
                        key={task.id}
                        to={`/tasks/${task.id}`}
                        className="flex items-center justify-between p-2 rounded hover:bg-slate-50 group"
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full 
                            ${task.status === 'completed' || task.status === 'accepted' ? 'bg-green-500' : 'bg-slate-300'}`} 
                          />
                          <span className={`text-sm ${task.status === 'completed' || task.status === 'accepted' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                            {task.title}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          View &rarr;
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create Milestone Modal */}
      {showMilestoneModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">{t('projects.detail.addMilestone')}</h3>
            <form onSubmit={handleCreateMilestone}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('createTask.title')}</label>
                  <input
                    type="text"
                    required
                    value={newMilestone.title}
                    onChange={e => setNewMilestone({...newMilestone, title: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('createTask.description')}</label>
                  <textarea
                    value={newMilestone.description}
                    onChange={e => setNewMilestone({...newMilestone, description: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none"
                    rows="3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('common.due')}</label>
                  <input
                    type="date"
                    value={newMilestone.deadline}
                    onChange={e => setNewMilestone({...newMilestone, deadline: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowMilestoneModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary rounded-lg"
                >
                  {t('common.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Link Tasks Modal */}
      {showLinkTaskModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 flex flex-col max-h-[80vh]">
            <h3 className="text-lg font-bold text-slate-800 mb-4">{t('projects.milestone.linkTasks')}</h3>
            <form onSubmit={handleLinkTasks} className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                {availableTasks.length === 0 ? (
                  <div className="text-center text-slate-400 py-4">{t('tasks.empty')}</div>
                ) : (
                  availableTasks.map(task => (
                    <label key={task.id} className="flex items-center gap-3 p-3 border border-slate-100 rounded-lg hover:bg-slate-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTaskIds.includes(task.id)}
                        onChange={e => {
                          if (e.target.checked) {
                            setSelectedTaskIds([...selectedTaskIds, task.id]);
                          } else {
                            setSelectedTaskIds(selectedTaskIds.filter(id => id !== task.id));
                          }
                        }}
                        className="w-4 h-4 text-brand-primary rounded border-slate-300 focus:ring-brand-primary"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-700 truncate">{task.title}</div>
                        <div className="text-xs text-slate-400">{t(`statuses.${task.status}`)}</div>
                      </div>
                    </label>
                  ))
                )}
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setShowLinkTaskModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={selectedTaskIds.length === 0}
                  className="px-4 py-2 text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary rounded-lg disabled:opacity-50"
                >
                  {t('common.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

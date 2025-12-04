import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api.js';
import useTranslation from '../i18n/useTranslation.js';
import useAuthStore from '../stores/authStore.js';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const isManager = ['company_admin', 'manager', 'dept_head'].includes(user?.role);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data.projects || []);
    } catch (error) {
      console.error('Failed to load projects', error);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    active: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
    on_hold: 'bg-amber-100 text-amber-700',
    cancelled: 'bg-slate-100 text-slate-600'
  };

  if (loading) return <div className="p-6">{t('common.loading')}</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">{t('projects.title')}</h1>
        {isManager && (
          <Link
            to="/projects/create"
            className="px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-brand-secondary"
          >
            + {t('projects.create')}
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            {t('projects.empty')}
          </div>
        ) : (
          projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="block bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-lg text-slate-800 line-clamp-1">{project.name}</h3>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[project.status]}`}>
                  {t(`projects.status.${project.status}`)}
                </span>
              </div>
              
              <p className="text-sm text-slate-500 mb-4 line-clamp-2 h-10">
                {project.description || t('taskCard.noDescription')}
              </p>

              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('projects.card.responsible')}:</span>
                  <span className="font-medium">{project.owner_name || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('projects.card.deadline')}:</span>
                  <span className="font-medium">
                    {project.deadline ? new Date(project.deadline).toLocaleDateString() : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('projects.card.milestones')}:</span>
                  <span className="font-medium">{project.milestones_completed} / {project.milestones_total}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('projects.card.activeTasks')}:</span>
                  <span className="font-medium">{project.active_tasks_count || 0}</span>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">{t('projects.card.progress')}</span>
                  <span className="font-medium text-brand-primary">{project.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-brand-primary h-full rounded-full transition-all duration-500"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

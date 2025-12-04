import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api.js';
import useTranslation from '../i18n/useTranslation.js';
import useAuthStore from '../stores/authStore.js';

export default function TaskHistory() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isStatusFilterOpen, setIsStatusFilterOpen] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const { t, statusLabel, priorityLabel } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const isManager = ['company_admin', 'manager', 'dept_head'].includes(user?.role);

  const loadTasks = async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.tasks || []);
    } catch (error) {
      console.error('Failed to load tasks', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const toggleRow = (taskId) => {
    if (expandedRowId === taskId) {
      setExpandedRowId(null);
    } else {
      setExpandedRowId(taskId);
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter ? task.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (!sortConfig.key) return 0;
    
    let aValue = a[sortConfig.key];
    let bValue = b[sortConfig.key];

    if (sortConfig.key === 'priority') {
      const priorityOrder = { urgent: 3, high: 2, normal: 1, low: 0 };
      aValue = priorityOrder[aValue] || 0;
      bValue = priorityOrder[bValue] || 0;
    }

    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const handleAcceptTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: 'accepted' });
      loadTasks();
    } catch (error) {
      console.error('Failed to accept task', error);
      alert('Failed to accept task');
    }
  };

  const handleRejectTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: 'in_progress' });
      loadTasks();
    } catch (error) {
      console.error('Failed to reject task', error);
      alert('Failed to reject task');
    }
  };

  const badgeClasses = {
    pending: 'bg-slate-100 text-slate-600',
    accepted: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-amber-100 text-amber-700',
    completed: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-rose-100 text-rose-700'
  };

  if (loading) return <div className="p-6">{t('common.loading')}</div>;

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-800">{t('sidebar.allTasks')}</h1>
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <input 
              type="text" 
              placeholder={t('common.search') || "Search..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none text-sm"
            />
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-slate-400 absolute left-3 top-2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="w-10 px-4 py-4"></th>
              <th className="px-6 py-4 font-semibold text-slate-600">{t('tasks.table.title')}</th>
              <th className="px-6 py-4 font-semibold text-slate-600">{t('tasks.table.priority')}</th>
              <th className="px-6 py-4 font-semibold text-slate-600 relative">
                <button 
                  className="flex items-center gap-2 hover:text-brand-primary transition-colors focus:outline-none"
                  onClick={() => setIsStatusFilterOpen(!isStatusFilterOpen)}
                >
                  {t('tasks.table.status')}
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={`w-4 h-4 ${statusFilter ? 'text-brand-primary' : 'text-slate-400'}`}>
                    <path fillRule="evenodd" d="M2.628 1.601C5.028 1.206 7.49 1 10 1s4.973.206 7.372.601a.75.75 0 01.628.74v2.288a2.25 2.25 0 01-.659 1.59l-4.682 4.683a2.25 2.25 0 00-.659 1.59v3.037c0 .684-.31 1.33-.844 1.757l-1.937 1.55A.75.75 0 018 18.25v-5.757a2.25 2.25 0 00-.659-1.591L2.659 6.22A2.25 2.25 0 012 4.629V2.34a.75.75 0 01.628-.74z" clipRule="evenodd" />
                  </svg>
                </button>
                
                {isStatusFilterOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsStatusFilterOpen(false)}></div>
                    <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-100 py-1 z-20">
                      <button
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 ${statusFilter === '' ? 'text-brand-primary font-medium bg-slate-50' : 'text-slate-600'}`}
                        onClick={() => { setStatusFilter(''); setIsStatusFilterOpen(false); }}
                      >
                        {t('tasks.filters.all') || 'All Statuses'}
                      </button>
                      {['pending', 'in_progress', 'completed', 'accepted', 'rejected', 'cancelled'].map((status) => (
                        <button
                          key={status}
                          className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 ${statusFilter === status ? 'text-brand-primary font-medium bg-slate-50' : 'text-slate-600'}`}
                          onClick={() => { setStatusFilter(status); setIsStatusFilterOpen(false); }}
                        >
                          {statusLabel(status)}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </th>
              <th className="px-6 py-4 font-semibold text-slate-600">{t('tasks.table.due')}</th>
              <th className="px-6 py-4 font-semibold text-slate-600">{t('tasks.table.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {sortedTasks.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                  {t('tasks.empty')}
                </td>
              </tr>
            ) : (
              sortedTasks.map((task) => (
                <>
                  <tr key={task.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-4">
                      <button 
                        onClick={() => toggleRow(task.id)} 
                        className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                          expandedRowId === task.id 
                            ? 'bg-slate-100 border-slate-300 text-slate-600' 
                            : 'bg-white border-slate-200 text-slate-400 hover:border-brand-primary hover:text-brand-primary'
                        }`}
                      >
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          viewBox="0 0 20 20" 
                          fill="currentColor" 
                          className={`w-5 h-5 transition-transform duration-200 ${expandedRowId === task.id ? 'rotate-180' : ''}`}
                        >
                          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{task.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                        ${task.priority === 'urgent' ? 'bg-red-100 text-red-700' : 
                          task.priority === 'high' ? 'bg-orange-100 text-orange-700' : 
                          task.priority === 'low' ? 'bg-slate-100 text-slate-600' : 
                          'bg-blue-100 text-blue-700'}`}>
                        {priorityLabel(task.priority)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badgeClasses[task.status] || 'bg-slate-100'}`}>
                        {statusLabel(task.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/tasks/${task.id}`}
                          className="text-brand-primary hover:text-brand-secondary font-medium"
                        >
                          {t('tasks.table.view')}
                        </Link>
                        {isManager && task.status === 'completed' && !task.accepted_at && (
                          <>
                            <button
                              onClick={() => handleAcceptTask(task.id)}
                              className="text-green-600 hover:text-green-800 font-medium text-xs bg-green-50 px-2 py-1 rounded border border-green-200"
                            >
                              {t('taskCard.accept')}
                            </button>
                            <button
                              onClick={() => handleRejectTask(task.id)}
                              className="text-red-600 hover:text-red-800 font-medium text-xs bg-red-50 px-2 py-1 rounded border border-red-200"
                            >
                              {t('taskCard.reject')}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expandedRowId === task.id && (
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <td colSpan="6" className="px-6 py-4">
                        <div className="pl-14 pr-6">
                          <div className="bg-white border border-slate-200 rounded-lg p-4">
                            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{t('createTask.description') || 'Description'}</h4>
                            <p className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed">
                              {task.description || t('taskCard.noDescription')}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

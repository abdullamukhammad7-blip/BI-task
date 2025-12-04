import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/api.js';
import useTranslation from '../i18n/useTranslation.js';

export default function TaskDetail() {
  const { taskId } = useParams();
  const [task, setTask] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, statusLabel, priorityLabel } = useTranslation();

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get(`/tasks/${taskId}`);
        setTask(response.data.task);
        setAssignments(response.data.assignments);
      } catch (err) {
        setError(err?.response?.data?.error || 'Failed to load task');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [taskId]);

  if (loading) return <p>{t('taskDetail.loading')}</p>;
  if (error) return <p className="text-rose-500">{error}</p>;
  if (!task) return <p>{t('taskDetail.notFound')}</p>;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-slate-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-800">{task.title}</h2>
            <p className="text-sm text-slate-500">{t('taskDetail.priority')}: {priorityLabel(task.priority)}</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-sm capitalize">{statusLabel(task.status)}</span>
        </div>
        <p className="mt-4 text-slate-600 whitespace-pre-line">{task.description || t('taskCard.noDescription')}</p>
        {task.due_date && <p className="text-sm text-slate-500 mt-2">{t('taskDetail.due')} {new Date(task.due_date).toLocaleString()}</p>}
      </div>

      <div className="bg-white rounded-lg border border-slate-100 p-6">
        <h3 className="text-lg font-semibold mb-4">{t('taskDetail.assignments')}</h3>
        <div className="space-y-3">
          {assignments.map((assignment) => (
            <div key={assignment.id} className="flex items-center justify-between border border-slate-100 rounded-md px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {assignment.first_name} {assignment.last_name}
                </p>
                <p className="text-xs text-slate-500">{t('taskDetail.status')}: {statusLabel(assignment.status)}</p>
              </div>
              <p className="text-xs text-slate-400">
                {assignment.updated_at ? new Date(assignment.updated_at).toLocaleString() : '—'}
              </p>
            </div>
          ))}
          {assignments.length === 0 && <p className="text-sm text-slate-400">{t('taskDetail.noAssignees')}</p>}
        </div>
      </div>
    </div>
  );
}

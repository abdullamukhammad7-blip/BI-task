import { Link } from 'react-router-dom';
import useTranslation from '../i18n/useTranslation.js';

const badgeClasses = {
  pending: 'bg-slate-100 text-slate-600',
  accepted: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  completed: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700'
};

export default function TaskCard({ task }) {
  const { t, statusLabel, priorityLabel } = useTranslation();
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-800">{task.title}</h3>
        <span className={`text-xs px-2 py-1 rounded-full ${badgeClasses[task.status] || 'bg-slate-100'}`}>
          {statusLabel(task.status)}
        </span>
      </div>
      <p className="text-sm text-slate-500 line-clamp-2">{task.description || t('taskCard.noDescription')}</p>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{t('taskCard.priority')}: {priorityLabel(task.priority)}</span>
        {task.due_date && <span>{t('taskCard.due')}: {new Date(task.due_date).toLocaleDateString()}</span>}
      </div>
      <Link
        to={`/tasks/${task.id}`}
        className="text-sm text-brand-secondary mt-2"
      >
        {t('taskCard.view')}
      </Link>
    </div>
  );
}

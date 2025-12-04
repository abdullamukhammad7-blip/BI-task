import { useEffect, useState } from 'react';
import api from '../api/api.js';
import TaskCard from '../components/TaskCard.jsx';
import useTranslation from '../i18n/useTranslation.js';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    const load = async () => {
      const response = await api.get('/tasks');
      setTasks(response.data.tasks || []);
      setLoading(false);
    };
    load();
  }, []);

  const counts = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'pending').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    completed: tasks.filter((t) => t.status === 'completed').length
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: t('dashboard.cards.inbox'), value: counts.pending },
          { label: t('dashboard.cards.inProgress'), value: counts.inProgress },
          { label: t('dashboard.cards.completed'), value: counts.completed },
          { label: t('dashboard.cards.all'), value: counts.total }
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-lg border border-slate-100 p-4">
            <p className="text-xs uppercase text-slate-400">{card.label}</p>
            <p className="text-2xl font-semibold text-slate-800">{card.value}</p>
          </div>
        ))}
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-800">{t('dashboard.recentTitle')}</h2>
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">{t('dashboard.loading')}</p>
        ) : tasks.length === 0 ? (
          <p className="text-sm text-slate-400">{t('dashboard.empty')}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tasks.slice(0, 6).map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/api.js';
import useTranslation from '../i18n/useTranslation.js';

export default function CreateTask() {
  const [form, setForm] = useState({ title: '', description: '', priority: 'normal', due_date: '', assignees: [] });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { taskId } = useParams();
  const { t } = useTranslation();
  const isEditMode = !!taskId;

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: usersData } = await api.get('/users');
        setUsers(usersData.users || []);

        if (isEditMode) {
          const { data: taskData } = await api.get(`/tasks/${taskId}`);
          const task = taskData.task;
          const assignments = taskData.assignments || [];
          
          setForm({
            title: task.title,
            description: task.description || '',
            priority: task.priority,
            due_date: task.due_date ? new Date(task.due_date).toISOString().slice(0, 16) : '',
            assignees: assignments.map(a => a.assignee_user_id)
          });
        }
      } catch (err) {
        console.error(err);
        alert('Failed to load data');
        if (isEditMode) navigate('/tasks');
      }
    };
    loadData();
  }, [taskId, isEditMode, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleAssignee = (id) => {
    setForm((prev) => ({
      ...prev,
      assignees: prev.assignees.includes(id)
        ? prev.assignees.filter((assignee) => assignee !== id)
        : [...prev.assignees, id]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditMode) {
        await api.put(`/tasks/${taskId}`, form);
      } else {
        await api.post('/tasks', form);
      }
      navigate('/tasks');
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-slate-100 p-6 space-y-4 max-w-2xl">
      <h2 className="text-lg font-bold text-slate-800 mb-4">
        {isEditMode ? t('createTask.editTitle') : t('createTask.createTitle')}
      </h2>
      <div>
        <label className="text-xs font-semibold text-slate-600">{t('createTask.title')}</label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
          required
        />
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-600">{t('createTask.description')}</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
          rows={4}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-600">{t('createTask.priority')}</label>
          <select name="priority" value={form.priority} onChange={handleChange} className="mt-1 w-full border border-slate-200 rounded-md px-3 py-2">
            {['low', 'normal', 'high', 'urgent'].map((option) => (
              <option key={option} value={option}>{t(`createTask.priorityOptions.${option}`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">{t('createTask.dueDate')}</label>
          <input type="datetime-local" name="due_date" value={form.due_date} onChange={handleChange} className="mt-1 w-full border border-slate-200 rounded-md px-3 py-2" />
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-600">{t('createTask.assignUsers')}</label>
        <div className="mt-2 grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-slate-100 rounded-md p-2">
          {users.map((user) => (
            <label key={user.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.assignees.includes(user.id)}
                onChange={() => toggleAssignee(user.id)}
              />
              {user.first_name} {user.last_name} <span className="text-xs text-slate-400">({user.role})</span>
            </label>
          ))}
          {users.length === 0 && <p className="text-xs text-slate-400">{t('createTask.noUsers')}</p>}
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 border border-slate-200 rounded-md">{t('createTask.cancel')}</button>
        <button type="submit" disabled={loading} className="px-4 py-2 bg-brand-primary text-white rounded-md">
          {loading ? t('createTask.saving') : (isEditMode ? t('createTask.save') : t('createTask.create'))}
        </button>
      </div>
    </form>
  );
}

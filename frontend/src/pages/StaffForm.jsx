import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/api.js';
import useTranslation from '../i18n/useTranslation.js';

export default function StaffForm({ mode }) {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    role: 'employee',
    department_id: '',
    position_id: '',
    password: ''
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [usersRes, deptsRes, posRes] = await Promise.all([
          mode === 'edit' && userId ? api.get('/users') : Promise.resolve({ data: { users: [] } }),
          api.get('/departments'),
          api.get('/positions')
        ]);

        setDepartments(deptsRes.data.departments || []);
        setPositions(posRes.data.positions || []);

        if (mode === 'edit' && userId) {
          const user = usersRes.data.users.find(u => u.id === userId);
          if (user) {
            setFormData({
              first_name: user.first_name,
              last_name: user.last_name,
              email: user.email || '',
              phone: user.phone || '',
              role: user.role,
              department_id: user.department_id || '',
              position_id: user.position_id || '',
              password: ''
            });
          }
        }
      } catch (err) {
        setError('Failed to load data');
      }
    };
    loadData();
  }, [mode, userId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = { ...formData };
      if (!payload.password) delete payload.password;
      if (!payload.department_id) payload.department_id = null;
      if (!payload.position_id) payload.position_id = null;
      if (!payload.email) payload.email = null;

      if (mode === 'create') {
        await api.post('/users', payload);
      } else {
        await api.patch(`/users/${userId}`, payload);
      }
      navigate('/staff');
    } catch (err) {
      setError(err?.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-slate-800 mb-6">
        {mode === 'create' ? t('staffForm.createTitle') : t('staffForm.editTitle')}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-slate-100 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('staffForm.fields.firstName')}</label>
            <input
              type="text"
              required
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('staffForm.fields.lastName')}</label>
            <input
              type="text"
              required
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('staffForm.fields.email')}</label>
            <input
              type="email"
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('staffForm.fields.phone')}</label>
            <input
              type="text"
              required
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">{t('staffForm.fields.role')}</label>
          <select
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          >
            <option value="employee">{t('staff.roles.employee')}</option>
            <option value="manager">{t('staff.roles.manager')}</option>
            <option value="dept_head">{t('staff.roles.dept_head')}</option>
            <option value="company_admin">{t('staff.roles.company_admin')}</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('staff.table.department')}</label>
            <select
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
              value={formData.department_id}
              onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
            >
              <option value="">-</option>
              {departments.map(dept => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('staff.table.position')}</label>
            <select
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
              value={formData.position_id}
              onChange={(e) => setFormData({ ...formData, position_id: e.target.value })}
            >
              <option value="">-</option>
              {positions
                .filter(p => !formData.department_id || p.department_id === formData.department_id)
                .map(pos => (
                  <option key={pos.id} value={pos.id}>{pos.name}</option>
                ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">{t('staffForm.fields.password')}</label>
          <input
            type="password"
            required={mode === 'create'}
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder={mode === 'edit' ? t('staffForm.fields.passwordHelp') : ''}
          />
        </div>

        {error && <p className="text-sm text-rose-500">{error}</p>}

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate('/staff')}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-md"
          >
            {t('staffForm.cancel')}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-sm bg-brand-primary text-white rounded-md hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? t('staffForm.saving') : t('staffForm.save')}
          </button>
        </div>
      </form>
    </div>
  );
}

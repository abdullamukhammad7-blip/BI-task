import { useEffect, useState } from 'react';
import api from '../api/api.js';
import useTranslation from '../i18n/useTranslation.js';
import useAuthStore from '../stores/authStore.js';

export default function Profile() {
  const { t } = useTranslation();
  const { user, setUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: ''
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/profile');
        setFormData({
          first_name: data.user.first_name,
          last_name: data.user.last_name,
          email: data.user.email,
          phone: data.user.phone || '',
          password: ''
        });
      } catch (err) {
        setError('Failed to load profile');
      }
    };
    loadProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const payload = { ...formData };
      if (!payload.password) delete payload.password;
      
      const { data } = await api.patch('/profile', payload);
      
      // Update local user store if needed (e.g. name changed)
      // We might need to merge with existing user data in store
      if (user) {
        setUser({ ...user, ...data.user });
      }
      
      setMessage(t('profile.updateSuccess'));
      setFormData(prev => ({ ...prev, password: '' }));
    } catch (err) {
      setError(err?.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-slate-800 mb-6">{t('profile.title')}</h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-slate-100 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('profile.fields.firstName')}</label>
            <input
              type="text"
              required
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('profile.fields.lastName')}</label>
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
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('profile.fields.email')}</label>
            <input
              type="email"
              required
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('profile.fields.phone')}</label>
            <input
              type="text"
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">{t('profile.fields.password')}</label>
          <input
            type="password"
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-primary"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder={t('profile.fields.passwordHelp')}
          />
        </div>

        {error && <p className="text-sm text-rose-500">{error}</p>}
        {message && <p className="text-sm text-emerald-600">{message}</p>}

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-sm bg-brand-primary text-white rounded-md hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? t('profile.saving') : t('profile.save')}
          </button>
        </div>
      </form>
    </div>
  );
}

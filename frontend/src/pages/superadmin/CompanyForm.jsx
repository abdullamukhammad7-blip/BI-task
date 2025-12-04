import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/api.js';
import useTranslation from '../../i18n/useTranslation.js';

const defaultForm = {
  name: '',
  contact_email: '',
  contact_phone: '',
  max_users: 10,
  is_active: true
};

const defaultAdminForm = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  password: ''
};

export default function CompanyForm() {
  const { companyId } = useParams();
  const isEdit = Boolean(companyId && companyId !== 'new');
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [adminForm, setAdminForm] = useState(defaultAdminForm);
  const [adminError, setAdminError] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (!isEdit) return;

    async function loadCompany() {
      try {
        const { data } = await api.get(`/companies/${companyId}`);
        const company = data.company;
        setForm({
          name: company.name || '',
          contact_email: company.contact_email || '',
          contact_phone: company.contact_phone || '',
          max_users: company.max_users || 10,
          is_active: Boolean(company.is_active)
        });
        if (company.admin) {
          setAdminForm({
            first_name: company.admin.first_name || '',
            last_name: company.admin.last_name || '',
            email: company.admin.email || '',
            phone: company.admin.phone || '',
            password: ''
          });
        }
        setError('');
      } catch (err) {
        setError(err?.response?.data?.error || 'Failed to load company');
      } finally {
        setLoading(false);
      }
    }

    loadCompany();
  }, [companyId, isEdit]);

  const handleChange = (evt) => {
    const { name, type, value, checked } = evt.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleAdminChange = (evt) => {
    const { name, value } = evt.target;
    setAdminForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setAdminError('');
  };

  const submitAdmin = async (companyId, force) => {
    const shouldSubmit = force || Object.values(adminForm).some((val) => Boolean(val));
    if (!shouldSubmit) return;

    if (!adminForm.first_name || !adminForm.last_name || !adminForm.email) {
      throw new Error(t('companyForm.adminRequired'));
    }

    if (force && !adminForm.password) {
      throw new Error(t('companyForm.adminPasswordRequired'));
    }

    const payload = {
      first_name: adminForm.first_name,
      last_name: adminForm.last_name,
      email: adminForm.email,
      phone: adminForm.phone || null,
      password: adminForm.password || undefined,
    };

    if (!payload.password) {
      delete payload.password;
    }

    await api.put(`/companies/${companyId}/admin`, payload);
  };

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    setSaving(true);
    setError('');

    try {
      const response = isEdit
        ? await api.put(`/companies/${companyId}`, form)
        : await api.post('/companies', form);

      const savedCompany = response.data.company;
      await submitAdmin(savedCompany.id, !isEdit);
      navigate('/superadmin/companies');
    } catch (err) {
      const message = err?.response?.data?.error || err.message || 'Failed to save company';
      if (message === t('companyForm.adminRequired') || message === t('companyForm.adminPasswordRequired')) {
        setAdminError(message);
      } else {
        setError(message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-800 mb-1">
        {isEdit ? t('companyForm.editTitle') : t('companyForm.createTitle')}
      </h1>
      <p className="text-sm text-slate-500 mb-6">
        {isEdit ? t('companyForm.editDescription') : t('companyForm.createDescription')}
      </p>

      {loading ? (
        <p className="text-sm text-slate-500">{t('dashboard.loading')}</p>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && <p className="text-sm text-rose-500">{error}</p>}

          <div>
            <label className="block text-sm font-medium text-slate-700">{t('companyForm.fields.name')}</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
              placeholder="Acme Corp"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">{t('companyForm.fields.contactEmail')}</label>
              <input
                type="email"
                name="contact_email"
                value={form.contact_email}
                onChange={handleChange}
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
                placeholder="admin@acme.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">{t('companyForm.fields.contactPhone')}</label>
              <input
                name="contact_phone"
                value={form.contact_phone}
                onChange={handleChange}
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
                placeholder="+1 555 555 1234"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">{t('companyForm.fields.maxUsers')}</label>
              <input
                type="number"
                name="max_users"
                min="1"
                value={form.max_users}
                onChange={handleChange}
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
              />
            </div>
            <div className="flex items-end gap-3">
              <input
                type="checkbox"
                id="is_active"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-slate-700">
                {t('companyForm.fields.active')}
              </label>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h2 className="text-lg font-semibold text-slate-800">{t('companyForm.adminHeading')}</h2>
            <p className="text-sm text-slate-500 mb-3">{t('companyForm.adminDescription')}</p>
            {adminError && <p className="text-sm text-rose-500">{adminError}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">{t('companyForm.admin.firstName')}</label>
                <input
                  name="first_name"
                  value={adminForm.first_name}
                  onChange={handleAdminChange}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
                  placeholder="Sara"
                  required={!isEdit}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">{t('companyForm.admin.lastName')}</label>
                <input
                  name="last_name"
                  value={adminForm.last_name}
                  onChange={handleAdminChange}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
                  placeholder="Root"
                  required={!isEdit}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">{t('companyForm.admin.email')}</label>
                <input
                  type="email"
                  name="email"
                  value={adminForm.email}
                  onChange={handleAdminChange}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
                  placeholder="admin@company.com"
                  required={!isEdit}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">{t('companyForm.admin.phone')}</label>
                <input
                  name="phone"
                  value={adminForm.phone}
                  onChange={handleAdminChange}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
                  placeholder="+1 555 123 4567"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700">{t('companyForm.admin.password')}</label>
              <input
                type="password"
                name="password"
                value={adminForm.password}
                onChange={handleAdminChange}
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2"
                placeholder={!isEdit ? 'TempPass123!' : t('companyForm.admin.passwordPlaceholder')}
                required={!isEdit}
              />
              {isEdit && <p className="text-xs text-slate-500 mt-1">{t('companyForm.admin.passwordHelp')}</p>}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-brand-primary text-white px-4 py-2 rounded-md text-sm disabled:opacity-60"
            >
              {saving ? t('companyForm.saving') : t('companyForm.save')}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-slate-500 text-sm"
            >
              {t('companyForm.cancel')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

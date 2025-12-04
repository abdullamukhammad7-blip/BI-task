import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/api.js';
import useTranslation from '../../i18n/useTranslation.js';

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/companies');
      setCompanies(data.companies || []);
      setError('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const toggleCompanyStatus = async (company) => {
    try {
      await api.patch(`/companies/${company.id}`, { is_active: !company.is_active });
      await loadCompanies();
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to update company');
    }
  };

  const deleteCompany = async (company) => {
    if (!window.confirm(`Are you sure you want to delete ${company.name}? This action cannot be undone.`)) return;
    try {
      await api.delete(`/companies/${company.id}`);
      await loadCompanies();
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to delete company');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">{t('companies.heading')}</h1>
        </div>
        <Link to="/superadmin/companies/new" className="bg-brand-primary text-white px-4 py-2 rounded-md text-sm">
          + {t('companies.newCompany')}
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-slate-100">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">{t('dashboard.loading')}</p>
        ) : error ? (
          <p className="p-6 text-sm text-rose-500">{error}</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500 uppercase">
              <tr>
                <th className="p-4">{t('companies.table.name')}</th>
                <th className="p-4">{t('companies.table.status')}</th>
                <th className="p-4">{t('companies.table.admin')}</th>
                <th className="p-4">{t('companies.table.created')}</th>
                <th className="p-4">{t('companies.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr key={company.id} className="border-t border-slate-100">
                  <td className="p-4 font-medium text-slate-800">{company.name}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${company.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {company.is_active ? t('common.active') : t('common.suspended')}
                    </span>
                  </td>
                  <td className="p-4">
                    {company.admin ? (
                      <div>
                        <p className="font-medium text-slate-800">{company.admin.first_name} {company.admin.last_name}</p>
                        <p className="text-xs text-slate-500">{company.admin.email}</p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">{t('companies.table.noAdmin')}</span>
                    )}
                  </td>
                  <td className="p-4 text-slate-500">{company.created_at ? new Date(company.created_at).toLocaleDateString() : '—'}</td>
                  <td className="p-4 flex gap-3 text-sm">
                    <Link to={`/superadmin/companies/${company.id}/edit`} className="text-brand-secondary">{t('companies.table.edit')}</Link>
                    <button
                      onClick={() => toggleCompanyStatus(company)}
                      className="text-slate-500 underline"
                    >
                      {company.is_active ? t('companies.table.suspend') : t('companies.table.activate')}
                    </button>
                    <button
                      onClick={() => deleteCompany(company)}
                      className="text-rose-500 underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {companies.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-slate-400">{t('companies.empty')}</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

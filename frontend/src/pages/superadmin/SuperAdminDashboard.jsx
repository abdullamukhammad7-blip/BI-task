import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/api.js';
import useTranslation from '../../i18n/useTranslation.js';

export default function SuperAdminDashboard() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/companies');
        setCompanies(data.companies || []);
      } catch (err) {
        setError(err?.response?.data?.error || 'Failed to load companies');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = {
    total: companies.length,
    active: companies.filter((c) => c.is_active).length,
    inactive: companies.filter((c) => !c.is_active).length
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">{t('superadmin.heading')}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: t('superadmin.stats.total'), value: stats.total },
          { label: t('superadmin.stats.active'), value: stats.active },
          { label: t('superadmin.stats.suspended'), value: stats.inactive }
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-lg border border-slate-100 p-4">
            <p className="text-xs uppercase text-slate-400">{card.label}</p>
            <p className="text-3xl font-semibold text-slate-800">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="bg-white rounded-lg border border-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">{t('superadmin.recentTitle')}</h2>
          </div>
          <Link to="/superadmin/companies" className="text-sm text-brand-secondary">{t('superadmin.viewAll')}</Link>
        </div>
        {loading ? (
          <p className="p-6 text-sm text-slate-500">{t('dashboard.loading')}</p>
        ) : error ? (
          <p className="p-6 text-sm text-rose-500">{error}</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500 uppercase">
              <tr>
                <th className="p-4">{t('superadmin.table.name')}</th>
                <th className="p-4">{t('superadmin.table.status')}</th>
                <th className="p-4">{t('superadmin.table.created')}</th>
                <th className="p-4">{t('companies.table.users')}</th>
              </tr>
            </thead>
            <tbody>
              {companies.slice(0, 10).map((company) => (
                <tr key={company.id} className="border-t border-slate-100">
                  <td className="p-4 font-medium text-slate-800">{company.name}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${company.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {company.is_active ? t('common.active') : t('common.suspended')}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500">{company.created_at ? new Date(company.created_at).toLocaleDateString() : '—'}</td>
                  <td className="p-4">
                    <Link 
                      to={`/superadmin/companies/${company.id}/stats`} 
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary font-medium hover:bg-brand-primary/20 transition-colors"
                    >
                      {company.user_count || 0}
                    </Link>
                  </td>
                </tr>
              ))}
              {companies.length === 0 && !loading && (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-slate-400">{t('superadmin.empty')}</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

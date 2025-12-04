import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../api/api.js';
import useTranslation from '../../i18n/useTranslation.js';

export default function CompanyStats() {
  const { companyId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    try {
      const { data } = await api.get(`/companies/${companyId}/stats`);
      setData(data);
    } catch (err) {
      setError('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [companyId]);

  const toggleStatus = async () => {
    if (!data?.company) return;
    try {
      await api.patch(`/companies/${companyId}`, { is_active: !data.company.is_active });
      loadStats();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  if (loading) return <div className="p-6">{t('common.loading')}</div>;
  if (error) return <div className="p-6 text-rose-500">{error}</div>;
  if (!data) return null;

  const { company, stats } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">{company.name}</h1>
          <p className="text-sm text-slate-500">{t('companyStats.title')}</p>
        </div>
        <div className="flex gap-3">
          <Link
            to={`/superadmin/companies/${company.id}/edit`}
            className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-md text-sm hover:bg-slate-50"
          >
            {t('companyStats.editCompany')}
          </Link>
          <button
            onClick={toggleStatus}
            className={`px-4 py-2 rounded-md text-sm text-white ${
              company.is_active ? 'bg-rose-500 hover:bg-rose-600' : 'bg-emerald-500 hover:bg-emerald-600'
            }`}
          >
            {company.is_active ? t('companyStats.suspendCompany') : t('companyStats.activateCompany')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Stats Card */}
        <div className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
          <h3 className="text-lg font-medium text-slate-800 mb-4">{t('companyStats.users')}</h3>
          <div className="text-3xl font-bold text-brand-primary mb-2">{stats.users.total}</div>
          <div className="text-sm text-slate-500 mb-4">{t('companyStats.totalUsers')}</div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-emerald-600">{t('companyStats.activeUsers')}</span>
              <span className="font-medium">{stats.users.active}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-rose-500">{t('companyStats.inactiveUsers')}</span>
              <span className="font-medium">{stats.users.inactive}</span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-400 uppercase mb-3">{t('companyStats.byRole')}</h4>
            <div className="space-y-2">
              {Object.entries(stats.users.byRole).map(([role, count]) => (
                <div key={role} className="flex justify-between text-sm">
                  <span className="text-slate-600">{t(`staff.roles.${role}`) || role}</span>
                  <span className="font-medium text-slate-800">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Task Stats Card */}
        <div className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
          <h3 className="text-lg font-medium text-slate-800 mb-4">{t('companyStats.tasks')}</h3>
          <div className="text-3xl font-bold text-brand-secondary mb-2">{stats.tasks.total}</div>
          <div className="text-sm text-slate-500 mb-4">{t('companyStats.totalTasks')}</div>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-400 uppercase mb-3">{t('companyStats.byStatus')}</h4>
            <div className="space-y-2">
              {Object.entries(stats.tasks.byStatus).map(([status, count]) => (
                <div key={status} className="flex justify-between text-sm">
                  <span className="text-slate-600">{t(`statuses.${status}`) || status}</span>
                  <span className="font-medium text-slate-800">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Admin Info Card */}
        <div className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
          <h3 className="text-lg font-medium text-slate-800 mb-4">{t('companies.table.admin')}</h3>
          {company.admin ? (
            <div className="space-y-3">
              <div>
                <div className="text-sm text-slate-500">{t('staff.table.name')}</div>
                <div className="font-medium text-slate-800">{company.admin.first_name} {company.admin.last_name}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">{t('staff.table.email')}</div>
                <div className="text-slate-800">{company.admin.email}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">{t('staff.table.status')}</div>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs ${company.admin.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {company.admin.is_active ? t('common.active') : t('common.suspended')}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-slate-400 italic">{t('companies.table.noAdmin')}</div>
          )}
        </div>
      </div>

      {/* Users List */}
      <div className="bg-white rounded-lg border border-slate-100 shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-medium text-slate-800">{t('companyStats.users')}</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500 uppercase">
            <tr>
              <th className="p-4">{t('staff.table.name')}</th>
              <th className="p-4">{t('staff.table.email')}</th>
              <th className="p-4">{t('staff.table.role')}</th>
              <th className="p-4">{t('staff.table.status')}</th>
              <th className="p-4">{t('companies.table.created')}</th>
            </tr>
          </thead>
          <tbody>
            {data.usersList && data.usersList.map((user) => (
              <tr key={user.id} className="border-t border-slate-100">
                <td className="p-4 font-medium text-slate-800">{user.first_name} {user.last_name}</td>
                <td className="p-4 text-slate-600">{user.email}</td>
                <td className="p-4 text-slate-600">{t(`staff.roles.${user.role}`) || user.role}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${user.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {user.is_active ? t('common.active') : t('common.suspended')}
                  </span>
                </td>
                <td className="p-4 text-slate-500">{new Date(user.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {(!data.usersList || data.usersList.length === 0) && (
              <tr>
                <td colSpan="5" className="p-6 text-center text-slate-400">{t('staff.empty')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

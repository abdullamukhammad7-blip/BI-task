import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useTranslation from '../i18n/useTranslation.js';
import useAuthStore from '../stores/authStore.js';

const PlusIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);

const PencilIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
  </svg>
);

const TrashIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);

export default function Departments() {
  const { t } = useTranslation();
  const { token, logout } = useAuthStore((state) => ({ 
    token: state.token, 
    logout: state.logout 
  }));
  const [activeTab, setActiveTab] = useState('departments');
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [modalType, setModalType] = useState('department');
  const [currentItem, setCurrentItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', department_id: '' });
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptRes, posRes, usersRes] = await Promise.all([
        fetch('http://localhost:4000/api/departments', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('http://localhost:4000/api/positions', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('http://localhost:4000/api/users', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (deptRes.status === 401 || posRes.status === 401 || usersRes.status === 401) {
        logout();
        return;
      }

      if (deptRes.ok) {
        const data = await deptRes.json();
        setDepartments(data.departments);
      }
      if (posRes.ok) {
        const data = await posRes.json();
        setPositions(data.positions);
      }
      if (usersRes.ok) {
        const data = await usersRes.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleOpenModal = (type, mode = 'create', item = null) => {
    setModalType(type);
    setModalMode(mode);
    setCurrentItem(item);
    setFormData({
      name: item ? item.name : '',
      department_id: item ? item.department_id : ''
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({ name: '', department_id: '' });
    setCurrentItem(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const endpoint = modalType === 'department' ? 'departments' : 'positions';
    const url = `http://localhost:4000/api/${endpoint}${modalMode === 'edit' ? `/${currentItem.id}` : ''}`;
    const method = modalMode === 'edit' ? 'PUT' : 'POST';

    const payload = modalType === 'department' 
      ? { 
          name: formData.name,
          ...(modalMode === 'edit' && currentItem ? { 
              parent_id: currentItem.parent_id,
              order_index: currentItem.order_index 
            } : {})
        }
      : { 
          name: formData.name, 
          department_id: formData.department_id || null,
          ...(modalMode === 'edit' && currentItem ? {
              order_index: currentItem.order_index
          } : {})
        };

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        handleCloseModal();
        fetchData();
      } else {
        if (res.status === 401) {
          logout();
          return;
        }
        const data = await res.json();
        alert(data.error || 'Failed to save');
      }
    } catch (error) {
      console.error('Failed to save', error);
      alert('An error occurred while saving');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm(t('departments.confirmDelete'))) return;

    const endpoint = type === 'department' ? 'departments' : (type === 'position' ? 'positions' : 'users');
    try {
      const res = await fetch(`http://localhost:4000/api/${endpoint}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.status === 401) {
        logout();
        return;
      }

      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error('Failed to delete', error);
    }
  };

  const handleMoveDepartment = async (deptId, newParentId, newIndex) => {
    const dept = departments.find(d => d.id === deptId);
    if (!dept) return;

    const updatedDepts = departments.map(d => {
      if (d.id === deptId) {
        return { ...d, parent_id: newParentId, order_index: newIndex };
      }
      return d;
    });
    setDepartments(updatedDepts);

    try {
      await fetch(`http://localhost:4000/api/departments/${deptId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          name: dept.name,
          parent_id: newParentId,
          order_index: newIndex
        })
      });
      fetchData();
    } catch (error) {
      console.error('Failed to move department', error);
      fetchData();
    }
  };

  const handleMovePosition = async (posId, newDeptId, newIndex) => {
    const pos = positions.find(p => p.id === posId);
    if (!pos) return;

    const updatedPositions = positions.map(p => {
      if (p.id === posId) {
        return { ...p, department_id: newDeptId, order_index: newIndex };
      }
      return p;
    });
    setPositions(updatedPositions);

    try {
      await fetch(`http://localhost:4000/api/positions/${posId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          name: pos.name,
          department_id: newDeptId,
          order_index: newIndex
        })
      });
      fetchData();
    } catch (error) {
      console.error('Failed to move position', error);
      fetchData();
    }
  };

  const handleMoveUser = async (userId, newPosId, newIndex) => {
    const targetPosition = positions.find(p => p.id === newPosId);
    const newDeptId = targetPosition ? targetPosition.department_id : null;

    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        return { ...u, position_id: newPosId, department_id: newDeptId };
      }
      return u;
    });
    setUsers(updatedUsers);

    try {
      await fetch(`http://localhost:4000/api/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          position_id: newPosId,
          department_id: newDeptId
        })
      });
      fetchData();
    } catch (error) {
      console.error('Failed to move user', error);
      fetchData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">{t('sidebar.departments')}</h1>
      </div>

      <div className="bg-white rounded-lg border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-100">
          {['departments', 'positions', 'staff'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-brand-primary border-b-2 border-brand-primary'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t(tab === 'staff' ? 'sidebar.staff' : `departments.tabs.${tab}`)}
            </button>
          ))}
        </div>

        <div className="p-0">
          {activeTab === 'departments' && (
            <div className="flex flex-col">
              <div className="flex justify-end p-4 border-b border-slate-100">
                <button
                  onClick={() => handleOpenModal('department')}
                  className="flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-colors"
                >
                  <PlusIcon className="w-5 h-5" />
                  {t('departments.addDepartment')}
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">{t('departments.departmentName')}</th>
                    <th className="px-6 py-3 font-medium text-right">{t('staff.table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {departments.length === 0 ? (
                    <tr>
                      <td colSpan="2" className="px-6 py-8 text-center text-slate-500">
                        {t('departments.emptyDepartments')}
                      </td>
                    </tr>
                  ) : (
                    departments.map((dept) => (
                      <tr key={dept.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3 font-medium text-slate-800">{dept.name}</td>
                        <td className="px-6 py-3 text-right flex justify-end gap-2">
                          <button onClick={() => handleOpenModal('department', 'edit', dept)} className="p-1 text-slate-400 hover:text-brand-primary">
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete('department', dept.id)} className="p-1 text-slate-400 hover:text-red-500">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          )}

          {activeTab === 'positions' && (
            <div className="flex flex-col">
              <div className="flex justify-end p-4 border-b border-slate-100">
                <button
                  onClick={() => handleOpenModal('position')}
                  className="flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-colors"
                >
                  <PlusIcon className="w-5 h-5" />
                  {t('departments.addPosition')}
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">{t('departments.positionName')}</th>
                    <th className="px-6 py-3 font-medium">{t('departments.departmentName')}</th>
                    <th className="px-6 py-3 font-medium text-right">{t('staff.table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {positions.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-slate-500">
                        {t('departments.emptyPositions')}
                      </td>
                    </tr>
                  ) : (
                    positions.map((pos) => (
                      <tr key={pos.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3 font-medium text-slate-800">{pos.name}</td>
                        <td className="px-6 py-3 text-slate-600">{pos.department_name || '-'}</td>
                        <td className="px-6 py-3 text-right flex justify-end gap-2">
                          <button onClick={() => handleOpenModal('position', 'edit', pos)} className="p-1 text-slate-400 hover:text-brand-primary">
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete('position', pos.id)} className="p-1 text-slate-400 hover:text-red-500">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          )}

          {activeTab === 'staff' && (
            <div className="flex flex-col">
              <div className="flex justify-end p-4 border-b border-slate-100">
                <Link
                  to="/staff/new"
                  className="flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-colors"
                >
                  <PlusIcon className="w-5 h-5" />
                  {t('staff.newStaff')}
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-6 py-3 font-medium">{t('staff.table.name')}</th>
                      <th className="px-6 py-3 font-medium">{t('staff.table.department')}</th>
                      <th className="px-6 py-3 font-medium">{t('staff.table.position')}</th>
                      <th className="px-6 py-3 font-medium text-right">{t('staff.table.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                          {t('staff.empty')}
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3 font-medium text-slate-800">{user.first_name} {user.last_name}</td>
                          <td className="px-6 py-3 text-slate-600">{user.department_name || '-'}</td>
                          <td className="px-6 py-3 text-slate-600">{t(`staff.roles.${user.role}`)}</td>
                          <td className="px-6 py-3 text-right flex justify-end gap-2">
                            <Link to={`/staff/${user.id}/edit`} className="p-1 text-slate-400 hover:text-brand-primary">
                              <PencilIcon className="w-4 h-4" />
                            </Link>
                            {user.role !== 'company_admin' && (
                              <button onClick={() => handleDelete('user', user.id)} className="p-1 text-slate-400 hover:text-red-500">
                                <TrashIcon className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4">
              {t(modalType === 'department' 
                ? (modalMode === 'create' ? 'departments.addDepartment' : 'departments.editDepartment')
                : (modalMode === 'create' ? 'departments.addPosition' : 'departments.editPosition')
              )}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t(modalType === 'department' ? 'departments.departmentName' : 'departments.positionName')}
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                />
              </div>

              {modalType === 'position' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {t('departments.selectDepartment')}
                  </label>
                  <select
                    value={formData.department_id}
                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                  >
                    <option value="">-</option>
                    {departments.map(dept => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                >
                  {t('staffForm.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary rounded-lg disabled:opacity-50"
                >
                  {saving ? t('staffForm.saving') : t('staffForm.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

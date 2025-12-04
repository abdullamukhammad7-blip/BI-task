import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import useAuthStore from '../stores/authStore.js';
import useTranslation from '../i18n/useTranslation.js';

// Icons
const HomeIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
  </svg>
);

const TasksIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
  </svg>
);

const UsersIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
  </svg>
);

const BuildingIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5M12 6.75h1.5M15 6.75h1.5M9 10.5h1.5M12 10.5h1.5M15 10.5h1.5M9 14.25h1.5M12 14.25h1.5M15 14.25h1.5M9 18h1.5M12 18h1.5M15 18h1.5" />
  </svg>
);

const ChevronDown = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
  </svg>
);

const ChevronRight = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);

const ProjectIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
  </svg>
);

export default function Sidebar({ isOpen = true }) {
  const user = useAuthStore((state) => state.user);
  const { t } = useTranslation();
  const location = useLocation();
  const [expanded, setExpanded] = useState({ tasks: true });

  const toggle = (key) => {
    setExpanded(prev => {
      if (prev[key]) return {};
      return { [key]: true };
    });
  };

  const menuItems = user?.role === 'superadmin'
    ? [
        { to: '/superadmin', label: t('sidebar.overview'), icon: HomeIcon },
        { to: '/superadmin/companies', label: t('sidebar.companies'), icon: BuildingIcon }
      ]
    : [
        { to: '/dashboard', label: t('sidebar.dashboard'), icon: HomeIcon },
        {
          key: 'tasks',
          label: t('sidebar.tasks'),
          icon: TasksIcon,
          children: [
            { to: '/tasks', label: t('tasks.board'), end: true },
            { to: '/tasks/all', label: t('sidebar.allTasks') }
          ]
        },
        { to: '/projects', label: t('sidebar.projects'), icon: ProjectIcon }
      ];

  if (user?.role === 'company_admin') {
    menuItems.push({
      key: 'hr',
      label: t('sidebar.hrManagement'),
      icon: UsersIcon,
      children: [
        { to: '/departments', label: t('sidebar.departments') }
      ]
    });
  }

  const renderItem = (item) => {
    if (item.children) {
      const isExpanded = expanded[item.key];
      const isActive = item.children.some(child => location.pathname === child.to);
      const Icon = item.icon;

      return (
        <div key={item.key}>
          <button
            onClick={() => isOpen && toggle(item.key)}
            className={`w-full flex items-center ${isOpen ? 'justify-between px-6' : 'justify-center px-2'} py-3 text-sm font-medium transition-all duration-500 ease-in-out ${
              isActive ? 'text-brand-primary bg-slate-50' : 'text-slate-600 hover:bg-slate-50'
            }`}
            title={!isOpen ? item.label : ''}
          >
            <div className={`flex items-center gap-3 ${!isOpen ? 'justify-center w-full' : ''}`}>
              <Icon className={`w-5 h-5 ${isActive ? 'text-brand-primary' : 'text-slate-400'}`} />
              {isOpen && <span>{item.label}</span>}
            </div>
            {isOpen && (isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />)}
          </button>
          <div className={`grid transition-all duration-500 ease-in-out ${isOpen && isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="overflow-hidden">
              {item.children.map(child => (
                <NavLink
                  key={child.to}
                  to={child.to}
                  end={child.end}
                  className={({ isActive }) => {
                    // Manual check to ensure strict equality when end is true
                    const active = child.end 
                      ? location.pathname === child.to 
                      : isActive;
                      
                    return `block pl-14 pr-6 py-2 text-sm transition-colors ${
                      active ? 'text-brand-primary font-medium' : 'text-slate-500 hover:text-slate-800'
                    }`;
                  }}
                >
                  {child.label}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      );
    }

    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end
        className={({ isActive }) =>
          `flex items-center gap-3 ${isOpen ? 'px-6' : 'px-2 justify-center'} py-3 text-sm font-medium transition-all duration-500 ease-in-out ${
            isActive ? 'text-brand-primary bg-slate-50 border-r-2 border-brand-primary' : 'text-slate-600 hover:bg-slate-50 border-r-2 border-transparent'
          }`
        }
        title={!isOpen ? item.label : ''}
      >
        {({ isActive }) => (
          <>
            <Icon className={`w-5 h-5 ${isActive ? 'text-brand-primary' : 'text-slate-400'}`} />
            {isOpen && <span>{item.label}</span>}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <aside className={`${isOpen ? 'w-64' : 'w-20'} transition-all duration-500 ease-in-out overflow-hidden bg-white shadow-sm border-r border-slate-100 whitespace-nowrap flex flex-col`}>
      <div className={`px-6 py-5 border-b border-slate-50 transition-all duration-500 ease-in-out ${!isOpen ? 'flex justify-center px-2' : ''}`}>
        <NavLink to={user?.role === 'superadmin' ? '/superadmin' : '/dashboard'} className="flex items-center gap-2 text-xl font-bold text-brand-primary hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 bg-brand-primary text-white rounded-lg flex items-center justify-center text-lg font-bold">
            BI
          </div>
          {isOpen && <span>TASK</span>}
        </NavLink>
      </div>
      <nav className="mt-4 flex-1 overflow-y-auto">
        {menuItems.map(renderItem)}
      </nav>
    </aside>
  );
}

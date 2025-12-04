import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tasks from './pages/Tasks.jsx';
import TaskDetail from './pages/TaskDetail.jsx';
import CreateTask from './pages/CreateTask.jsx';
import ProtectedLayout from './components/ProtectedLayout.jsx';
import RoleGuard from './components/RoleGuard.jsx';
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard.jsx';
import Companies from './pages/superadmin/Companies.jsx';
import CompanyForm from './pages/superadmin/CompanyForm.jsx';
import CompanyStats from './pages/superadmin/CompanyStats.jsx';
import StaffForm from './pages/StaffForm.jsx';
import Departments from './pages/Departments.jsx';
import Profile from './pages/Profile.jsx';

import TaskHistory from './pages/TaskHistory.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import CreateProject from './pages/CreateProject.jsx';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={<ProtectedLayout />}
      >
        <Route path="/profile" element={<Profile />} />
        <Route element={<RoleGuard allowed={['superadmin']} />}>
          <Route path="/superadmin" element={<SuperAdminDashboard />} />
          <Route path="/superadmin/companies" element={<Companies />} />
          <Route path="/superadmin/companies/new" element={<CompanyForm mode="create" />} />
          <Route path="/superadmin/companies/:companyId/edit" element={<CompanyForm mode="edit" />} />
          <Route path="/superadmin/companies/:companyId/stats" element={<CompanyStats />} />
        </Route>
        <Route element={<RoleGuard allowed={['company_admin']} />}>
          <Route path="/staff/new" element={<StaffForm mode="create" />} />
          <Route path="/staff/:userId/edit" element={<StaffForm mode="edit" />} />
          <Route path="/departments" element={<Departments />} />
        </Route>
        <Route element={<RoleGuard allowed={['company_admin', 'manager', 'dept_head', 'employee']} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/tasks/all" element={<TaskHistory />} />
          <Route path="/tasks/create" element={<CreateTask />} />
          <Route path="/tasks/:taskId/edit" element={<CreateTask />} />
          <Route path="/tasks/:taskId" element={<TaskDetail />} />
          
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/create" element={<CreateProject />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
        </Route>
        <Route index element={<Navigate to="/dashboard" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;

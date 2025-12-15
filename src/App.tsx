import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './pages/Login';
import { EmployeeDashboard } from './pages/employee/Dashboard';
import { MyRequests } from './pages/employee/MyRequests';
import { ManagerDashboard } from './pages/manager/Dashboard';
import { ApproverQueue } from './pages/manager/ApproverQueue';
import { AccountsDashboard } from './pages/accounts/Dashboard';
import { AccountsQueue } from './pages/accounts/AccountsQueue';
import { DisburseAdvances } from './pages/accounts/DisburseAdvances';
import { FinalizeSettlements } from './pages/accounts/FinalizeSettlements';
import { MyRequests as AccountMyRequests } from './pages/accounts/AccountMyRequests';
import { AdminDashboard } from './pages/admin/Dashboard';
import { UserManagement } from './pages/admin/UserManagement';
import { DepartmentManagement } from './pages/admin/DepartmentManagement';
import { CategoryManagement } from './pages/admin/CategoryManagement';
import { SystemSettings } from './pages/admin/SystemSettings';
import { Reports } from './pages/Reports';
// import ManagerMyRequests from './pages/manager/ManagerMyRequests';
// // import MyRequests from './pages/employee/MyRequests';
// import AdminMyRequests from './pages/admin/AdminMyRequests';
// import AccountMyRequests from './pages/account/AccountMyRequests';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function RoleBasedDashboard() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case 'employee':
      return <EmployeeDashboard />;
    case 'manager':
      return <ManagerDashboard />;
    case 'accounts':
      return <AccountsDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
}


function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <RoleBasedDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-requests"
        element={
          <ProtectedRoute>
            <MyRequests />
          </ProtectedRoute>
        }
      />
      <Route
        path="/accounts/my-requests"
        element={
          <ProtectedRoute>
            <AccountMyRequests />
          </ProtectedRoute>
        }
      />
      <Route
        path="/approver-queue"
        element={
          <ProtectedRoute>
            <ApproverQueue />
          </ProtectedRoute>
        }
      />
      <Route
        path="/accounts-queue"
        element={
          <ProtectedRoute>
            <AccountsQueue />
          </ProtectedRoute>
        }
      />
      <Route
        path="/disburse-advances"
        element={
          <ProtectedRoute>
            <DisburseAdvances />
          </ProtectedRoute>
        }
      />
      <Route
        path="/finalize-settlements"
        element={
          <ProtectedRoute>
            <FinalizeSettlements />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute>
            <UserManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/departments"
        element={
          <ProtectedRoute>
            <DepartmentManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute>
            <CategoryManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute>
            <SystemSettings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Reports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/raise-ticket"
        element={
          <ProtectedRoute>
            <div className="min-h-screen bg-white flex items-center justify-center p-8">
              <div className="text-center max-w-2xl">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">External Ticket System</h1>
                <p className="text-gray-600 mb-6">
                  The ticket system is hosted externally at:
                </p>
                <a
                  href="https://it.imperativepulse.in/forms/ticket"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Open Ticket System
                </a>
              </div>
            </div>
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

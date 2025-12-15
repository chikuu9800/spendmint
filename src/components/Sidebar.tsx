import { NavLink } from 'react-router-dom';
import {  
  Home,
  FileText,
  CheckCircle,
  IndianRupee,
  Users,
  Building2,
  Tag,
  Settings,
  BarChart3,
  HelpCircle,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  roles: string[];
}

const navItems: NavItem[] = [
  { to: '/dashboard', icon: <Home size={20} />, label: 'Dashboard', roles: ['employee', 'manager', 'accounts', 'admin'] },
  { to: '/my-requests', icon: <FileText size={20} />, label: 'My Requests', roles: ['employee', 'manager', 'accounts', 'admin'] },
  { to: '/approver-queue', icon: <CheckCircle size={20} />, label: 'Approver Queue', roles: ['manager', 'accounts', 'admin'] },
  { to: '/accounts-queue', icon: <IndianRupee size={20} />, label: 'Accounts Queue', roles: ['accounts', 'admin'] },
  { to: '/disburse-advances', icon: <IndianRupee size={20} />, label: 'Disburse Advances', roles: ['accounts', 'admin'] },
  { to: '/finalize-settlements', icon: <CheckCircle size={20} />, label: 'Finalize Settlements', roles: ['accounts', 'admin'] },
  { to: '/admin/users', icon: <Users size={20} />, label: 'User Management', roles: ['admin'] },
  { to: '/admin/departments', icon: <Building2 size={20} />, label: 'Department Management', roles: ['admin'] },
  { to: '/admin/categories', icon: <Tag size={20} />, label: 'Category Management', roles: ['admin'] },
  { to: '/admin/settings', icon: <Settings size={20} />, label: 'System Settings', roles: ['admin'] },
  { to: '/reports', icon: <BarChart3 size={20} />, label: 'Reports', roles: ['manager', 'accounts', 'admin'] },
  { to: '/raise-ticket', icon: <HelpCircle size={20} />, label: 'Raise a Ticket', roles: ['employee', 'manager', 'accounts', 'admin'] },
];

interface SidebarProps {
  onNewExpense?: () => void;
  onNewPrebook?: () => void;
}

export function Sidebar({ onNewExpense, onNewPrebook }: SidebarProps) {
  const { user } = useAuth();

  const filteredNavItems = navItems.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  return (
    <aside className="w-52 bg-gray-50 border-r border-gray-200 min-h-screen sticky top-16 overflow-y-auto">
      {/* Quick Actions Section
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h3>
        <div className="space-y-1">
          <button
            onClick={onNewExpense}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-gray-600 hover:bg-blue-50 hover:text-blue-600"
          >
            <FileText size={20} />
            <span className="text-sm font-medium">New Expense</span>
          </button>
          <button
            onClick={onNewPrebook}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-gray-600 hover:bg-green-50 hover:text-green-600"
          >
            <BookOpen size={20} />
            <span className="text-sm font-medium">New Pre-book</span>
          </button>
        </div>
      </div> */}

      {/* Navigation Items */}
      <nav className="p-4 space-y-1">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Navigation</h3>
        {filteredNavItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`
            }
          >
            {item.icon}
            <span className="text-sm font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

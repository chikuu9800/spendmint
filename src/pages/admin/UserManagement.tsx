import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { Users, Search, CreditCard as Edit, Trash2 } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { userService } from '../../services/userService';
import type { User, CreateUserRequest, UpdateUserRequest } from '../../types/api';

type tabRoleb = 'all' | 'Employee' | 'Manager' | 'Accounts' | 'Admin';
type tabStatusb = 'all' | 'active' | 'inactive';

export function UserManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<tabRoleb>('all');
  const [statusTab, setStatusTab] = useState<tabStatusb>('all');
  const [formData, setFormData] = useState<CreateUserRequest>({
    email: '',
    fullName: '',
    role: 'Employee',
    department: '',
    isActive: true,
    password: ''
  });

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await userService.getUsers();
        
        if (response.success) {
          setUsers(response.data);
        } else {
          setError('Failed to load users');
        }
      } catch (err: any) {
        console.error('Error fetching users:', err);
        setError(err.response?.data?.message || 'Failed to fetch users');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const activeUsers = users.filter(u => u.is_active).length;
  const managers = users.filter(u => u.role === 'Manager').length;
  const newThisMonth = users.filter(u => {
    const createdDate = new Date(u.created_at);
    const now = new Date();
    return createdDate.getMonth() === now.getMonth() && createdDate.getFullYear() === now.getFullYear();
  }).length;

  const filteredUsers = users.filter(user =>{
    const matchesTab = activeTab === 'all' || user.role === activeTab;
    const matchesStatus = statusTab === 'all' || (statusTab === 'active' ? user.is_active : !user.is_active);
    const matchesSearch =
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTab && matchesSearch && matchesStatus;
  }
  );

  // Handle user actions
  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsEditing(true);
    setFormData({
      email: user.email,
      fullName: user.name,
      role: user.role,
      department: user.department,
      isActive: user.is_active,
      password: ''
    });
  };

  const handleAddUser = () => {
    setSelectedUser(null);
    setIsEditing(true);
    setFormData({
      email: '',
      fullName: '',
      role: 'Employee',
      department: '',
      isActive: true,
      password: ''
    });
  };

  const handleSaveUser = async () => {
    try {
      setError(null);
      
      if (selectedUser) {
        // Update existing user
        const updateData: UpdateUserRequest = {
          email: formData.email,
          fullName: formData.fullName,
          role: formData.role,
          department: formData.department,
          isActive: formData.isActive,
          ...(formData.password && { password: formData.password })
        };
        
        await userService.updateUser(selectedUser.id, updateData);
      } else {
        // Create new user
        await userService.createUser(formData);
      }
      
      // Refresh users list
      const response = await userService.getUsers();
      if (response.success) {
        setUsers(response.data);
      }
      
      setIsEditing(false);
      setSelectedUser(null);
    } catch (err: any) {
      console.error('Error saving user:', err);
      setError(err.response?.data?.message || 'Failed to save user');
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        setError(null);
        await userService.deleteUser(userId);
        
        // Refresh users list
        const response = await userService.getUsers();
        if (response.success) {
          setUsers(response.data);
        }
      } catch (err: any) {
        console.error('Error deleting user:', err);
        setError(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">Manage system users, roles, and permissions</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-800">{error}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <MetricCard icon={<Users size={20} />} label="Total Users" value={users.length} iconColor="bg-blue-500" />
          <MetricCard icon={<Users size={20} />} label="Active Users" value={activeUsers} iconColor="bg-green-500" />
          <MetricCard icon={<Users size={20} />} label="Managers" value={managers} iconColor="bg-purple-500" />
          <MetricCard icon={<Users size={20} />} label="New This Month" value={newThisMonth} iconColor="bg-orange-500" />
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex-1 relative w-full">
                <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div className="flex gap-2">
                <select onChange={(e) => setActiveTab(e.target.value as tabRoleb)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                  <option value="all">All Roles</option>
                  <option value="Employee">Employee</option>
                  <option value="Manager">Manager</option>
                  <option value="Accounts">Accounts</option>
                  <option value="Admin">Admin</option>
                </select>
                <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                  <option>All Departments</option>
                </select>
                <select onChange={(e) => setStatusTab(e.target.value as tabStatusb)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <Button variant="primary" onClick={handleAddUser}>+ Add User</Button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Last Login</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium text-sm">{user.name.charAt(0)}</span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={user.role === 'Employee' ? 'expense' : user.role === 'Admin' ? 'high' : 'medium'}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-gray-900">{user.department}</td>
                    <td className="px-6 py-4">
                      <Badge variant={user.is_active ? 'active' : 'inactive'}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {user.email_verified_at ? new Date(user.email_verified_at).toLocaleDateString() : 'Never'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleEditUser(user)} className="text-gray-600 hover:text-blue-600">
                          <Edit size={18} />
                        </button>
                        <button onClick={() => handleDeleteUser(user.id)} className="text-gray-600 hover:text-red-600">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isEditing && (
        <Modal isOpen={isEditing} onClose={() => setIsEditing(false)} title={selectedUser ? "Edit User" : "Add User"} size="md">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input 
                type="text" 
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input 
                type="password" 
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder={selectedUser ? "Leave blank to keep current" : "Enter password"}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
              />
              <p className="text-xs text-gray-500 mt-1">
                {selectedUser ? "Leave blank to keep current password" : "Password is required for new users"}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value as any})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="Employee">Employee</option>
                  <option value="Manager">Manager</option>
                  <option value="Accounts">Accounts</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input 
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select 
                value={formData.isActive ? "Active" : "Inactive"}
                onChange={(e) => setFormData({...formData, isActive: e.target.value === "Active"})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" onClick={() => setIsEditing(false)} className="flex-1">Cancel</Button>
              <Button variant="primary" onClick={handleSaveUser} className="flex-1">
                {selectedUser ? "Update User" : "Create User"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
}

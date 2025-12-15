import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { Building2, Users, Search, CreditCard as Edit, Trash2 } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { departmentService } from '../../services/departmentService';
import type { Department, CreateDepartmentRequest, UpdateDepartmentRequest } from '../../types/api';

export function DepartmentManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<CreateDepartmentRequest>({
    name: '',
    description: '',
    manager_id: undefined,
    status: 'Active'
  });

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await departmentService.getDepartments();
        
        if (response.success) {
          setDepartments(response.data);
        } else {
          setError('Failed to load departments');
        }
      } catch (err: any) {
        console.error('Error fetching departments:', err);
        setError(err.response?.data?.message || 'Failed to fetch departments');
      } finally {
        setLoading(false);
      }
    };

    fetchDepartments();
  }, []);

  const filteredDepts = departments.filter(dept =>
    dept.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusVariant = (status: string): 'active' | 'inactive' => {
    return status.toLowerCase() === 'active' ? 'active' : 'inactive';
  };

  // Handle department actions
  const handleEditDepartment = (dept: Department) => {
    setSelectedDept(dept);
    setIsEditing(true);
    setFormData({
      name: dept.name,
      description: dept.description || '',
      manager_id: dept.manager_id,
      status: dept.status
    });
  };

  const handleAddDepartment = () => {
    setSelectedDept(null);
    setIsEditing(true);
    setFormData({
      name: '',
      description: '',
      manager_id: undefined,
      status: 'Active'
    });
  };

  const handleSaveDepartment = async () => {
    try {
      setError(null);
      
      if (selectedDept) {
        const updateData: UpdateDepartmentRequest = formData;
        await departmentService.updateDepartment(selectedDept.id, updateData);
      } else {
        await departmentService.createDepartment(formData);
      }
      
      const response = await departmentService.getDepartments();
      if (response.success) {
        setDepartments(response.data);
      }
      
      setIsEditing(false);
      setSelectedDept(null);
    } catch (err: any) {
      console.error('Error saving department:', err);
      setError(err.response?.data?.message || 'Failed to save department');
    }
  };

  const handleDeleteDepartment = async (deptId: number) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        setError(null);
        await departmentService.deleteDepartment(deptId);
        
        const response = await departmentService.getDepartments();
        if (response.success) {
          setDepartments(response.data);
        }
      } catch (err: any) {
        console.error('Error deleting department:', err);
        setError(err.response?.data?.message || 'Failed to delete department');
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
          <h1 className="text-2xl font-bold text-gray-900">Department Management</h1>
          <p className="text-gray-600 mt-1">Manage organizational departments and structure</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-800">{error}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MetricCard icon={<Building2 size={20} />} label="Total Departments" value={departments.length} iconColor="bg-blue-500" />
          <MetricCard icon={<Users size={20} />} label="Total Employees" value={departments.reduce((sum, d) => sum + (d.users_count || 0), 0)} iconColor="bg-green-500" />
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex gap-4 items-center justify-between">
              <div className="flex-1 relative">
                <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search departments..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <select className="px-4 py-2 border border-gray-300 rounded-lg">
                <option>All Status</option>
              </select>
              <Button variant="primary" onClick={handleAddDepartment}>+ Add Department</Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Manager</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Employees</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredDepts.map((dept) => (
                  <tr key={dept.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{dept.name}</td>
                    <td className="px-6 py-4 text-gray-600">{dept.manager?.name || '-'}</td>
                    <td className="px-6 py-4 text-gray-600">{dept.users_count || 0}</td>
                    <td className="px-6 py-4"><Badge variant={getStatusVariant(dept.status)}>{dept.status}</Badge></td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => handleEditDepartment(dept)} className="text-gray-600 hover:text-blue-600"><Edit size={18} /></button>
                        <button onClick={() => handleDeleteDepartment(dept.id)} className="text-gray-600 hover:text-red-600"><Trash2 size={18} /></button>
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
        <Modal 
          isOpen={isEditing} 
          onClose={() => {
            setIsEditing(false);
            setSelectedDept(null);
            setFormData({
              name: '',
              description: '',
              manager_id: undefined,
              status: 'Active'
            });
          }} 
          title={selectedDept ? "Edit Department" : "Add Department"}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Manager</label>
              <select 
                value={formData.manager_id || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, manager_id: e.target.value ? parseInt(e.target.value) : undefined }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Select manager</option>
                {/* TODO: Add manager options from API */}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea 
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3} 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'Active' | 'Inactive' }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button 
                variant="secondary" 
                onClick={() => {
                  setIsEditing(false);
                  setSelectedDept(null);
                  setFormData({
                    name: '',
                    description: '',
                    manager_id: undefined,
                    status: 'Active'
                  });
                }} 
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handleSaveDepartment}
                className="flex-1"
              >
                {selectedDept ? 'Update Department' : 'Add Department'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
}

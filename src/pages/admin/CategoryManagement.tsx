import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { Tag, FileText, Search, CreditCard as Edit, Trash2 } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { categoryService } from '../../services/categoryService';
import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../../types/api';

export function CategoryManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<CreateCategoryRequest>({
    name: '',
    description: '',
    code: '',
    budget_limit: undefined,
    requires_approval: true
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await categoryService.getCategories();
        
        if (response.success) {
          setCategories(response.data);
        } else {
          setError('Failed to load categories');
        }
      } catch (err: any) {
        console.error('Error fetching categories:', err);
        setError(err.response?.data?.message || 'Failed to fetch categories');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const totalRequests = categories.length; // Using length as proxy since requestCount might not be available
  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle category actions
  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category);
    setIsEditing(true);
    setFormData({
      name: category.name,
      description: category.description || '',
      code: category.code,
      budget_limit: category.budget_limit ? parseFloat(category.budget_limit) : undefined,
      requires_approval: category.requires_approval
    });
  };

  const handleAddCategory = () => {
    setSelectedCategory(null);
    setIsEditing(true);
    setFormData({
      name: '',
      description: '',
      code: '',
      budget_limit: undefined,
      requires_approval: true
    });
  };

  const handleSaveCategory = async () => {
    try {
      setError(null);
      
      if (selectedCategory) {
        // Update existing category
        const updateData: UpdateCategoryRequest = {
          name: formData.name,
          description: formData.description,
          code: formData.code,
          budget_limit: formData.budget_limit,
          requires_approval: formData.requires_approval
        };
        
        await categoryService.updateCategory(selectedCategory.id, updateData);
      } else {
        // Create new category
        await categoryService.createCategory(formData);
      }
      
      // Refresh categories list
      const response = await categoryService.getCategories();
      if (response.success) {
        setCategories(response.data);
      }
      
      setIsEditing(false);
      setSelectedCategory(null);
    } catch (err: any) {
      console.error('Error saving category:', err);
      setError(err.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDeleteCategory = async (categoryId: number) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        setError(null);
        await categoryService.deleteCategory(categoryId);
        
        // Refresh categories list
        const response = await categoryService.getCategories();
        if (response.success) {
          setCategories(response.data);
        }
      } catch (err: any) {
        console.error('Error deleting category:', err);
        setError(err.response?.data?.message || 'Failed to delete category');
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
          <h1 className="text-2xl font-bold text-gray-900">Category Management</h1>
          <p className="text-gray-600 mt-1">Manage expense categories and budgets</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-800">{error}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MetricCard icon={<Tag size={20} />} label="Total Categories" value={categories.length} iconColor="bg-blue-500" />
          <MetricCard icon={<FileText size={20} />} label="Total Requests" value={totalRequests} iconColor="bg-yellow-500" />
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex gap-4 items-center justify-between">
              <div className="flex-1 relative">
                <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search categories..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <select className="px-4 py-2 border border-gray-300 rounded-lg">
                <option>All Status</option>
              </select>
              <Button variant="primary" onClick={handleAddCategory}>+ Add Category</Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Requests</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCategories.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Tag size={18} className="text-blue-600" />
                        <div>
                          <div className="font-medium text-gray-900">{category.name}</div>
                          <div className="text-sm text-gray-500">{category.code}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 max-w-md truncate">{category.description || 'No description'}</td>
                    <td className="px-6 py-4 text-gray-600">-</td>
                    <td className="px-6 py-4">
                      <Badge variant={category.requires_approval ? 'active' : 'inactive'}>
                        {category.requires_approval ? 'Requires Approval' : 'Auto Approved'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => handleEditCategory(category)} className="text-gray-600 hover:text-blue-600"><Edit size={18} /></button>
                        <button onClick={() => handleDeleteCategory(category.id)} className="text-gray-600 hover:text-red-600"><Trash2 size={18} /></button>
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
        <Modal isOpen={isEditing} onClose={() => setIsEditing(false)} title={selectedCategory ? "Edit Category" : "Add Category"} size="md">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea 
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3} 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
              <input 
                type="text" 
                value={formData.code}
                onChange={(e) => setFormData({...formData, code: e.target.value})}
                placeholder="e.g., CAT-001"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Budget Limit (Optional)</label>
              <input 
                type="number" 
                value={formData.budget_limit || ''}
                onChange={(e) => setFormData({...formData, budget_limit: e.target.value ? parseFloat(e.target.value) : undefined})}
                placeholder="Enter budget limit"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Requires Approval</label>
              <select 
                value={formData.requires_approval ? "true" : "false"}
                onChange={(e) => setFormData({...formData, requires_approval: e.target.value === "true"})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" onClick={() => setIsEditing(false)} className="flex-1">Cancel</Button>
              <Button variant="primary" onClick={handleSaveCategory} className="flex-1">
                {selectedCategory ? "Update Category" : "Create Category"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
}

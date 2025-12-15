import { ReactNode } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Plus, FileText, BookOpen, X, Trash2, Upload } from 'lucide-react';
import { useState, useEffect } from 'react';
import { requestService } from '../services/requestService';
import { departmentService } from '../services/departmentService';
import { categoryService } from '../services/categoryService';
import type { CreateRequestData } from '../types/api';
import { userService } from '../services/userService';

interface LayoutProps {
  children: ReactNode;
}

// New Expense Popup Component
const NewPrebookPopup: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: '',
    department: '',
  });

  const [lineItems, setLineItems] = useState([
    { id: '1', amount: '', category: '', description: '', receipt: null }
  ]);
  const [approvers, setApprovers] = useState<string[]>([]);
  const [approverUsers, setApproverUsers] = useState<any[]>([]); // Add this line
  const [approversLoading, setApproversLoading] = useState(false); // Add this line

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // State for departments and categories
  const [departments, setDepartments] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Fetch departments and categories when component mounts
  useEffect(() => {
    const fetchData = async () => {
      if (!isOpen) return;
      
      try {
        setDataLoading(true);
        setError(null);
        
        // Fetch departments
        try {
          const departmentsResponse = await departmentService.getDepartmentsList();
          console.log('Departments response:', departmentsResponse);
          
          if (departmentsResponse.success && departmentsResponse.data) {
            setDepartments(departmentsResponse.data);
          } else {
            // Fallback departments if API fails
            setDepartments([
              { id: 1, name: 'IT' },
              { id: 2, name: 'Marketing' },
              { id: 3, name: 'Finance' },
              { id: 4, name: 'HR' },
              { id: 5, name: 'Operations' }
            ]);
          }
        } catch (deptErr) {
          console.error('Error fetching departments:', deptErr);
          // Fallback departments
          setDepartments([
            { id: 1, name: 'IT' },
            { id: 2, name: 'Marketing' },
            { id: 3, name: 'Finance' },
            { id: 4, name: 'HR' },
            { id: 5, name: 'Operations' }
          ]);
        }
        
        // Fetch categories
        try {
          const categoriesResponse = await categoryService.getCategories();
          console.log('Categories response:', categoriesResponse);
          
          if (categoriesResponse.success && categoriesResponse.data) {
            setCategories(categoriesResponse.data);
          } else {
            // Fallback categories if API fails
            setCategories([
              { id: 1, name: 'Travel' },
              { id: 2, name: 'Meals' },
              { id: 3, name: 'Equipment' },
              { id: 4, name: 'Software' },
              { id: 5, name: 'Office Supplies' },
              { id: 6, name: 'Training' },
              { id: 7, name: 'Marketing' }
            ]);
          }
        } catch (catErr) {
          console.error('Error fetching categories:', catErr);
          // Fallback categories
          setCategories([
            { id: 1, name: 'Travel' },
            { id: 2, name: 'Meals' },
            { id: 3, name: 'Equipment' },
            { id: 4, name: 'Software' },
            { id: 5, name: 'Office Supplies' },
            { id: 6, name: 'Training' },
            { id: 7, name: 'Marketing' }
          ]);
        }
      } catch (err) {
        console.error('Error in fetchData:', err);
        setError('Failed to load form data. Using default options.');
      } finally {
        setDataLoading(false);
      }
    };

    fetchData();
  }, [isOpen]);

  if (!isOpen) return null;

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      { id: Date.now().toString(), amount: '', category: '', description: '', receipt: null }
    ]);
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter(item => item.id !== id));
    }
  };

  const updateLineItem = (id: string, field: string, value: any) => {
    setLineItems(lineItems.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const addApprover = () => {
    setApprovers([...approvers, '']);
  };

  const updateApprover = (index: number, value: string) => {
    const newApprovers = [...approvers];
    newApprovers[index] = value;
    setApprovers(newApprovers);
  };

  const removeApprover = (index: number) => {
    setApprovers(approvers.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return lineItems.reduce((total, item) => total + (parseFloat(item.amount) || 0), 0);
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('Title is required');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    if (!formData.department) {
      setError('Department is required');
      return false;
    }
    if (lineItems.some(item => !item.amount || parseFloat(item.amount) <= 0)) {
      setError('All line items must have a valid amount');
      return false;
    }
    if (lineItems.some(item => !item.category)) {
      setError('All line items must have a category');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // Prepare line items for API
      const formattedLineItems = lineItems.map(item => ({
        amount: parseFloat(item.amount) || 0,
        category_id: parseInt(item.category) || 1, // Default to category 1 if not selected
        description: item.description
      }));

      // Collect attachments from receipts if any
      const attachments: File[] = [];
      lineItems.forEach((item) => {
        const receipt: any = (item as any).receipt;
        if (receipt && typeof receipt === 'object' && typeof receipt.name === 'string') {
          attachments.push(receipt as File);
        }
      });

      // Prepare request data
      const requestData: CreateRequestData = {
        type: 'expense',
        subject: formData.title,
        reason: formData.description,
        project: formData.project,
        department: formData.department,
        line_items: formattedLineItems,
        approvers: approvers.filter(a => a.trim() !== '').map(a => parseInt(a) || 0).filter(id => id > 0)
      };

      // Create the request (with attachments if any)
      const createRes = await requestService.createRequest(requestData, attachments.length > 0 ? attachments : undefined);

      // Immediately submit the created draft for approval if created successfully
      if (createRes?.success && (createRes as any).data?.id) {
        await requestService.submitRequest((createRes as any).data.id as number);
      }
      
      // Show success message
      setSuccessMessage('Expense request submitted successfully!');
      
      // Close the modal and reset form after a short delay
      setTimeout(() => {
        onClose();
        resetForm();
      }, 1500);
    } catch (err) {
      setError('Failed to submit expense request. Please try again.');
      console.error('Error submitting expense request:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      project: '',
      department: '',
    });
    setLineItems([
      { id: '1', amount: '', category: '', description: '', receipt: null }
    ]);
    setApprovers([]);
    setError(null);
    setSuccessMessage(null);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h5 className="text-2xl font-bold text-gray-900">New PreBook Expense Request</h5>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-700 text-sm">{successMessage}</p>
            </div>
          )}
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                required
                placeholder="Enter request title"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                placeholder="Enter request description"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Enter project name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.project}
                  onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  disabled={dataLoading}
                >
                  <option value="">{dataLoading ? 'Loading departments...' : 'Select Department'}</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Line Items</h3>
              <button
                type="button"
                onClick={addLineItem}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-4 h-4" />
                <span>Add Item</span>
              </button>
            </div>

            {lineItems.map((item, index) => (
              <div key={item.id} className="border rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-gray-900">Item {index + 1}</h4>
                  {lineItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLineItem(item.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={item.amount}
                      onChange={(e) => updateLineItem(item.id, 'amount', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={item.category}
                      onChange={(e) => updateLineItem(item.id, 'category', e.target.value)}
                      disabled={dataLoading}
                    >
                      <option value="">{dataLoading ? 'Loading categories...' : 'Select Category'}</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="Item description"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={item.description}
                      onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Receipt
                    </label>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <Upload className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">Upload</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) updateLineItem(item.id, 'receipt', file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Total Amount */}
          <div className="border-t pt-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Total Amount:</h3>
              <p className="text-2xl font-bold text-gray-900">₹{calculateTotal().toLocaleString()}</p>
            </div>
          </div>

          
            {/* Approvers */}
<div className="border-t pt-6">
  <div className="flex items-center justify-between mb-4">
    <h3 className="text-lg font-semibold text-gray-900">Approvals</h3>
    <button
      type="button"
      onClick={addApprover}
      className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
      disabled={approversLoading}
    >
      <Plus className="w-4 h-4" />
      <span>Add Approver</span>
    </button>
  </div>

  {approversLoading ? (
    <div className="text-center py-4">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
      <p className="text-gray-500 mt-2">Loading approvers...</p>
    </div>
  ) : (
    <>
      {approvers.map((approver, index) => (
        <div key={index} className="flex items-center space-x-4 mb-3">
          <select
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={approver}
            onChange={(e) => updateApprover(index, e.target.value)}
          >
            <option value="">Select Approver</option>
            {approverUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} - {user.role} {user.department && `(${user.department})`}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => removeApprover(index)}
            className="text-red-600 hover:text-red-700 p-2 rounded hover:bg-red-50 transition-colors"
            disabled={approvers.length <= 1}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </>
  )}

  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
    <div className="text-sm text-blue-700 space-y-1">
      <p><strong>Required Approval:</strong> These Approvals will indicate requests in the next order shown (1 – 2 – 3).</p>
      <p>Each approved period can be then granted and is assigned before they can take action.</p>
      <p>After all agreement approvals, this request grants for Absent or for Funding.</p>
    </div>
  </div>
</div>

          {/* Action Buttons */}
          <div className="border-t pt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              // onClick={saveDraft}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Save Draft
            </button>
            <button
              type="submit"
              // onClick={submitRequest}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// New Pre-book Popup Component
// New Expense Popup Component
const NewExpensePopup: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: '',
    department: '',
  });

  const [lineItems, setLineItems] = useState([
    { id: '1', amount: '', category: '', description: '', receipt: null }
  ]);

  const [approvers, setApprovers] = useState<string[]>([]);
  const [approverUsers, setApproverUsers] = useState<any[]>([]);
  const [approversLoading, setApproversLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // State for departments and categories
  const [departments, setDepartments] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Fetch departments and categories when component mounts
  useEffect(() => {
    const fetchData = async () => {
      if (!isOpen) return;
      
      try {
        setDataLoading(true);
        setError(null);
        
        // Fetch departments
        try {
          const departmentsResponse = await departmentService.getDepartmentsList();
          console.log('Departments response:', departmentsResponse);
          
          if (departmentsResponse.success && departmentsResponse.data) {
            setDepartments(departmentsResponse.data);
          } else {
            // Fallback departments if API fails
            setDepartments([
              { id: 1, name: 'IT' },
              { id: 2, name: 'Marketing' },
              { id: 3, name: 'Finance' },
              { id: 4, name: 'HR' },
              { id: 5, name: 'Operations' }
            ]);
          }
        } catch (deptErr) {
          console.error('Error fetching departments:', deptErr);
          // Fallback departments
          setDepartments([
            { id: 1, name: 'IT' },
            { id: 2, name: 'Marketing' },
            { id: 3, name: 'Finance' },
            { id: 4, name: 'HR' },
            { id: 5, name: 'Operations' }
          ]);
        }
        
        // Fetch categories
        try {
          const categoriesResponse = await categoryService.getCategories();
          console.log('Categories response:', categoriesResponse);
          
          if (categoriesResponse.success && categoriesResponse.data) {
            setCategories(categoriesResponse.data);
          } else {
            // Fallback categories if API fails
            setCategories([
              { id: 1, name: 'Travel' },
              { id: 2, name: 'Meals' },
              { id: 3, name: 'Equipment' },
              { id: 4, name: 'Software' },
              { id: 5, name: 'Office Supplies' },
              { id: 6, name: 'Training' },
              { id: 7, name: 'Marketing' }
            ]);
          }
        } catch (catErr) {
          console.error('Error fetching categories:', catErr);
          // Fallback categories
          setCategories([
            { id: 1, name: 'Travel' },
            { id: 2, name: 'Meals' },
            { id: 3, name: 'Equipment' },
            { id: 4, name: 'Software' },
            { id: 5, name: 'Office Supplies' },
            { id: 6, name: 'Training' },
            { id: 7, name: 'Marketing' }
          ]);
        }
      } catch (err) {
        console.error('Error in fetchData:', err);
        setError('Failed to load form data. Using default options.');
      } finally {
        setDataLoading(false);
      }
    };

    fetchData();
  }, [isOpen]);

  // Fetch approvers when component mounts
  useEffect(() => {
    const fetchApprovers = async () => {
      if (!isOpen) return;
      
      try {
        setApproversLoading(true);
        const approversResponse = await userService.getApprovers();
        console.log('Approvers response:', approversResponse);
        
        if (approversResponse.success && approversResponse.data) {
          setApproverUsers(approversResponse.data);
        } else {
          // Fallback if API fails
          console.warn('Using fallback approvers data');
          setApproverUsers([
            { 
              id: 1, 
              name: 'John Manager', 
              email: 'john@example.com',
              role: 'manager', 
              department: 'IT',
              status: 'active'
            },
            { 
              id: 2, 
              name: 'Sarah Director', 
              email: 'sarah@example.com',
              role: 'director', 
              department: 'Finance',
              status: 'active'
            }
          ]);
        }
      } catch (err) {
        console.error('Error fetching approvers:', err);
        // Fallback data
        setApproverUsers([
          { 
            id: 1, 
            name: 'John Manager', 
            email: 'john@example.com',
            role: 'manager', 
            department: 'IT',
            status: 'active'
          },
          { 
            id: 2, 
            name: 'Sarah Director', 
            email: 'sarah@example.com',
            role: 'director', 
            department: 'Finance',
            status: 'active'
          }
        ]);
      } finally {
        setApproversLoading(false);
      }
    };

    fetchApprovers();
  }, [isOpen]);

  if (!isOpen) return null;

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      { id: Date.now().toString(), amount: '', category: '', description: '', receipt: null }
    ]);
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter(item => item.id !== id));
    }
  };

  const updateLineItem = (id: string, field: string, value: any) => {
    setLineItems(lineItems.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const addApprover = () => {
    setApprovers([...approvers, '']);
  };

  const updateApprover = (index: number, value: string) => {
    const newApprovers = [...approvers];
    newApprovers[index] = value;
    setApprovers(newApprovers);
  };

  const removeApprover = (index: number) => {
    setApprovers(approvers.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return lineItems.reduce((total, item) => total + (parseFloat(item.amount) || 0), 0);
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('Title is required');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    if (!formData.department) {
      setError('Department is required');
      return false;
    }
    if (lineItems.some(item => !item.amount || parseFloat(item.amount) <= 0)) {
      setError('All line items must have a valid amount');
      return false;
    }
    if (lineItems.some(item => !item.category)) {
      setError('All line items must have a category');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // Prepare line items for API
      const formattedLineItems = lineItems.map(item => ({
        amount: parseFloat(item.amount) || 0,
        category_id: parseInt(item.category) || 1,
        description: item.description
      }));

      // Collect attachments from receipts if any
      const attachments: File[] = [];
      lineItems.forEach((item) => {
        const receipt: any = (item as any).receipt;
        if (receipt && typeof receipt === 'object' && typeof receipt.name === 'string') {
          attachments.push(receipt as File);
        }
      });

      // Prepare request data
      const requestData: CreateRequestData = {
        type: 'expense',
        subject: formData.title,
        reason: formData.description,
        project: formData.project,
        department: formData.department,
        line_items: formattedLineItems,
        approvers: approvers.filter(a => a.trim() !== '').map(a => parseInt(a) || 0).filter(id => id > 0)
      };

      // Create the request (with attachments if any)
      const createRes = await requestService.createRequest(requestData, attachments.length > 0 ? attachments : undefined);

      // Immediately submit the created draft for approval if created successfully
      if (createRes?.success && (createRes as any).data?.id) {
        await requestService.submitRequest((createRes as any).data.id as number);
      }
      
      // Show success message
      setSuccessMessage('Expense request submitted successfully!');
      
      // Close the modal and reset form after a short delay
      setTimeout(() => {
        onClose();
        resetForm();
      }, 1500);
    } catch (err) {
      setError('Failed to submit expense request. Please try again.');
      console.error('Error submitting expense request:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      project: '',
      department: '',
    });
    setLineItems([
      { id: '1', amount: '', category: '', description: '', receipt: null }
    ]);
    setApprovers([]);
    setError(null);
    setSuccessMessage(null);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-2xl font-bold text-gray-900">New Expense Request</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-700 text-sm">{successMessage}</p>
            </div>
          )}
          
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                required
                placeholder="Enter request title"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                placeholder="Enter request description"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Enter project name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.project}
                  onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  disabled={dataLoading}
                >
                  <option value="">{dataLoading ? 'Loading departments...' : 'Select Department'}</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Line Items</h3>
              <button
                type="button"
                onClick={addLineItem}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-4 h-4" />
                <span>Add Item</span>
              </button>
            </div>

            {lineItems.map((item, index) => (
              <div key={item.id} className="border rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-gray-900">Item {index + 1}</h4>
                  {lineItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLineItem(item.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={item.amount}
                      onChange={(e) => updateLineItem(item.id, 'amount', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={item.category}
                      onChange={(e) => updateLineItem(item.id, 'category', e.target.value)}
                      disabled={dataLoading}
                    >
                      <option value="">{dataLoading ? 'Loading categories...' : 'Select Category'}</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="Item description"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={item.description}
                      onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Receipt
                    </label>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <Upload className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">Upload</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) updateLineItem(item.id, 'receipt', file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Total Amount */}
          <div className="border-t pt-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Total Amount:</h3>
              <p className="text-2xl font-bold text-gray-900">₹{calculateTotal().toLocaleString()}</p>
            </div>
          </div>

          {/* Approvers */}
          <div className="border-t pt-6">
  <div className="flex items-center justify-between mb-4">
    <h3 className="text-lg font-semibold text-gray-900">Approvals</h3>
    <button
      type="button"
      onClick={addApprover}
      className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
      disabled={approversLoading}
    >
      <Plus className="w-4 h-4" />
      <span>Add Approver</span>
    </button>
  </div>

  {approversLoading ? (
    <div className="text-center py-4">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
      <p className="text-gray-500 mt-2">Loading approvers...</p>
    </div>
  ) : (
    <>
      {approvers.map((approver, index) => (
        <div key={index} className="flex items-center space-x-4 mb-3">
          <select
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={approver}
            onChange={(e) => updateApprover(index, e.target.value)}
          >
            <option value="">Select Approver</option>
            {approverUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} - {user.role} {user.department && `(${user.department})`}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => removeApprover(index)}
            className="text-red-600 hover:text-red-700 p-2 rounded hover:bg-red-50 transition-colors"
            disabled={approvers.length <= 1}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </>
  )}

  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
    <div className="text-sm text-blue-700 space-y-1">
      <p><strong>Required Approval:</strong> These Approvals will indicate requests in the next order shown (1 – 2 – 3).</p>
      <p>Each approved period can be then granted and is assigned before they can take action.</p>
      <p>After all agreement approvals, this request grants for Absent or for Funding.</p>
    </div>
  </div>
</div>


          {/* Action Buttons */}
          <div className="border-t pt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Save Draft
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export function Layout({ children }: LayoutProps) {
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showExpensePopup, setShowExpensePopup] = useState(false);
  const [showPrebookPopup, setShowPrebookPopup] = useState(false);

  const handleExpenseClick = () => {
    setShowQuickActions(false);
    setShowExpensePopup(true);
  };

  const handlePrebookClick = () => {
    setShowQuickActions(false);
    setShowPrebookPopup(true);
  };

  const closeExpensePopup = () => {
    setShowExpensePopup(false);
  };

  const closePrebookPopup = () => {
    setShowPrebookPopup(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sidebar 
          onNewExpense={handleExpenseClick}
          onNewPrebook={handlePrebookClick}
        />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setShowQuickActions(!showQuickActions)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-colors z-40"
      >
        <Plus
          size={24}
          className={`transform transition-transform duration-200 ${
            showQuickActions ? 'rotate-45' : 'rotate-0'
          }`}
        />
      </button>

      {/* Quick Actions Menu */}
      {showQuickActions && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setShowQuickActions(false)}
          />
          <div className="fixed bottom-24 right-6 bg-white rounded-lg shadow-xl border border-gray-200 p-2 z-40 w-56">
            <button 
              onClick={handleExpenseClick}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors text-sm font-medium text-gray-700 flex items-center space-x-2"
            >
              <FileText className="w-4 h-4 text-blue-500" />
              <span>New Expense Request</span>
            </button>
            <button 
              onClick={handlePrebookClick}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors text-sm font-medium text-gray-700 flex items-center space-x-2"
            >
              <BookOpen className="w-4 h-4 text-green-500" />
              <span>New Pre-book Request</span>
            </button>
          </div>
        </>
      )}

      {/* Popup Modals */}
      <NewExpensePopup 
        isOpen={showExpensePopup} 
        onClose={closeExpensePopup} 
      />
      
      <NewPrebookPopup 
        isOpen={showPrebookPopup} 
        onClose={closePrebookPopup} 
      />
    </div>
  );
}
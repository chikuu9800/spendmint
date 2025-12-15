import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { FileText, Clock, CheckCircle, IndianRupee, Search, Eye, Edit, Send, Trash2, Calendar, Building2, Tag, X, User, Mail, DollarSign, MapPin, FileCheck, Plus, BookOpen, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { requestService } from '../../services/requestService';
import type { Request } from '../../types/api';
import { useNavigate } from 'react-router-dom';

type TabType = 'all' | 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';

// Helper function to map API types to Badge variants
const mapTypeToVariant = (type: string): 'expense' | 'prebook' => {
  return type === 'pre-book' ? 'prebook' : 'expense';
};

// Define API response type
interface RequestsResponse {
  success: boolean;
  data: {
    requests?: Request[];
    categories?: any[];
  };
  message?: string;
}

// Modal Components
const ViewRequestModal = ({ request, isOpen, onClose }: { request: Request | null; isOpen: boolean; onClose: () => void }) => {
  if (!isOpen || !request) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Request Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Header Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{request.subject || 'Untitled Request'}</h3>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant={request.status as any}>{request.status}</Badge>
                <Badge variant={mapTypeToVariant(request.type)}>
                  {request.type}
                </Badge>
              </div>
              <p className="text-gray-600">{request.reason || 'No description provided'}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-gray-900 mb-2">
                ₹{parseFloat(request.total_amount || '0').toLocaleString()}
              </div>
              <div className="text-sm text-gray-500">
                Request #{request.id}
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar size={20} className="text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Request Date</div>
                  <div className="font-medium">
                    {new Date(request.submitted_at || request.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Building2 size={20} className="text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Department</div>
                  <div className="font-medium">{request.department || 'No department'}</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Tag size={20} className="text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Project</div>
                  <div className="font-medium">{request.project || 'No project'}</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <User size={20} className="text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Requester</div>
                  <div className="font-medium text-gray-900">{request.user?.name || 'Unknown'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Line Items Section */}
          {request.line_items && request.line_items.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Line Items</h4>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Description</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Category</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Amount</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {request.line_items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3 text-sm text-gray-900">{item.description || 'No description'}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {item.category ? item.category.name : 'No category'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">₹{parseFloat(item.amount || '0').toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {item.attachment_path ? (
                            <a href={item.attachment_path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                              View Receipt
                            </a>
                          ) : 'No receipt'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Approvers Section */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Approval Workflow</h4>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileCheck size={16} className="text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Sequential Approval Flow</span>
              </div>
              <p className="text-sm text-blue-800">
                Approvers will review requests in the exact order shown. Each approver must wait for the previous one to approve before they can take action. After all approvers approve, the request goes to Accounts for funding.
              </p>
            </div>
            
            {request.approvers && request.approvers.length > 0 && (
              <div className="mt-4 space-y-3">
                {request.approvers.map((approver, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                      <User size={16} className="text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{approver.approver?.name}</div>
                      <div className="text-sm text-gray-500">{approver.approver?.department}</div>
                    </div>
                    <Badge variant={approver.status === 'approved' ? 'approved' : 'pending'}>
                      {approver.status || 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Current Status */}
          <div className="border-t border-gray-200 pt-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Current Status</h4>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-500">Current Stage</div>
                <div className="font-medium text-gray-900">{request.current_stage || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Last Updated</div>
                <div className="font-medium text-gray-900">
                  {new Date(request.updated_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

// Edit Expense Request Modal
const EditExpenseRequestModal = ({ request, isOpen, onClose, onSave }: { request: Request | null; isOpen: boolean; onClose: () => void; onSave: (data: any) => void }) => {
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (request) {
      setFormData({
        title: request.subject || '',
        description: request.reason || '',
        project: request.project || '',
        department: request.department || '',
      });

      // Set line items from request
      if (request.line_items && request.line_items.length > 0) {
        setLineItems(request.line_items.map((item, index) => ({
          id: (index + 1).toString(),
          amount: item.amount || '',
          category: typeof item.category === 'object' ? item.category.name : item.category,
          description: item.description || '',
          receipt: null
        })));
      }

      // Set approvers from request
      if (request.approvers && request.approvers.length > 0) {
        setApprovers(request.approvers.map(approver => approver.approver?.name || ''));
      }
    }
  }, [request]);

  if (!isOpen || !request) return null;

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

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // Prepare the updated request data
      const updatedData = {
        subject: formData.title,
        reason: formData.description,
        project: formData.project,
        department: formData.department,
        total_amount: calculateTotal().toString(),
        line_items: lineItems.map(item => ({
          amount: parseFloat(item.amount) || 0,
          category: item.category,
          description: item.description
        })),
        approvers: approvers.filter(a => a.trim() !== '')
      };

      await onSave(updatedData);
    } catch (err) {
      setError('Failed to update expense request. Please try again.');
      console.error('Error updating expense request:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Edit Expense Request</h2>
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
                >
                  <option value="">Select Department</option>
                  <option value="IT">IT</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Finance">Finance</option>
                  <option value="HR">HR</option>
                  <option value="Operations">Operations</option>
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
                    >
                      <option value="">Select Category</option>
                      <option value="Travel">Travel</option>
                      <option value="Meals">Meals</option>
                      <option value="Equipment">Equipment</option>
                      <option value="Software">Software</option>
                      <option value="Office Supplies">Office Supplies</option>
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
              >
                <Plus className="w-4 h-4" />
                <span>Add Approver</span>
              </button>
            </div>

            {approvers.map((approver, index) => (
              <div key={index} className="flex items-center space-x-4 mb-3">
                <select
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={approver}
                  onChange={(e) => updateApprover(index, e.target.value)}
                >
                  <option value="">Select Approver</option>
                  <option value="manager1">Manager 1</option>
                  <option value="manager2">Manager 2</option>
                  <option value="director">Director</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeApprover(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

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
              {loading ? 'Updating...' : 'Update Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Edit Pre-book Request Modal
const EditPrebookRequestModal = ({ request, isOpen, onClose, onSave }: { request: Request | null; isOpen: boolean; onClose: () => void; onSave: (data: any) => void }) => {
  const [formData, setFormData] = useState({
    subject: '',
    category: '',
    amount: '',
    reason: '',
    department: '',
  });

  const [approvers, setApprovers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (request) {
      const categoryName = request.line_items[0]?.category?.name || '';
      setFormData({
        subject: request.subject || '',
        category: categoryName,
        amount: request.total_amount || '',
        reason: request.reason || '',
        department: request.department || '',
      });

      // Set approvers from request
      if (request.approvers && request.approvers.length > 0) {
        setApprovers(request.approvers.map(approver => approver.approver?.name || ''));
      }
    }
  }, [request]);

  if (!isOpen || !request) return null;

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

  const validateForm = () => {
    if (!formData.subject.trim()) {
      setError('Subject is required');
      return false;
    }
    if (!formData.category) {
      setError('Category is required');
      return false;
    }
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setError('Amount must be greater than 0');
      return false;
    }
    if (!formData.reason.trim()) {
      setError('Reason is required');
      return false;
    }
    if (!formData.department) {
      setError('Department is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // Prepare the updated request data
      const updatedData = {
        subject: formData.subject,
        reason: formData.reason,
        department: formData.department,
        category: formData.category,
        total_amount: formData.amount,
        line_items: [{
          amount: parseFloat(formData.amount) || 0,
          category: formData.category,
          description: formData.reason
        }],
        approvers: approvers.filter(a => a.trim() !== '')
      };

      await onSave(updatedData);
    } catch (err) {
      setError('Failed to update pre-book request. Please try again.');
      console.error('Error updating pre-book request:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Edit Pre-book Request</h2>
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

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subject
            </label>
            <input
              type="text"
              required
              placeholder="Enter pre-book subject"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="">Select Category</option>
              <option value="Travel">Travel</option>
              <option value="Meals">Meals</option>
              <option value="Equipment">Equipment</option>
              <option value="Software">Software</option>
              <option value="Office Supplies">Office Supplies</option>
              <option value="Training">Training</option>
              <option value="Marketing">Marketing</option>
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (₹)
            </label>
            <input
              type="number"
              required
              placeholder="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason
            </label>
            <textarea
              required
              placeholder="Explain why this pre-book is needed"
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            />
          </div>

          {/* Department */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
            >
              <option value="">Select Department</option>
              <option value="IT">IT</option>
              <option value="Marketing">Marketing</option>
              <option value="Finance">Finance</option>
              <option value="HR">HR</option>
              <option value="Operations">Operations</option>
            </select>
          </div>

          {/* Approvers */}
          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Approvers</h3>
              <button
                type="button"
                onClick={addApprover}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-4 h-4" />
                <span>Add Approver</span>
              </button>
            </div>

            {approvers.map((approver, index) => (
              <div key={index} className="flex items-center space-x-4 mb-3">
                <select
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={approver}
                  onChange={(e) => updateApprover(index, e.target.value)}
                >
                  <option value="">Select Approver</option>
                  <option value="manager1">Manager 1</option>
                  <option value="manager2">Manager 2</option>
                  <option value="director">Director</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeApprover(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-700">
                <strong>Segmental Approval Flow:</strong> Approvers will review requests in the exact order shown (1 – 2 – 3). Each approver must wait for the previous one to approve before they can take action. After all approvers approve, the request goes to Account for funding.
              </p>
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
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Updating...' : 'Update Pre-book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export function MyRequests() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  
  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editExpenseModalOpen, setEditExpenseModalOpen] = useState(false);
  const [editPrebookModalOpen, setEditPrebookModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);

  // Fetch requests
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await requestService.getRequestsWithCategories({ user_id: Number(user?.id) }) as RequestsResponse;
        
        if (res.success) {
          const requestsData = res.data.requests || [];
          setRequests(requestsData);
        } else {
          setError('Failed to fetch requests');
        }
      } catch (err) {
        console.error('Error fetching requests:', err);
        setError('Failed to fetch requests. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.id) fetchRequests();
  }, [user?.id]);

  const userRequests = requests;

  const filteredRequests = userRequests.filter(req => {
    const matchesTab = activeTab === 'all' || req.status === activeTab;
    const matchesSearch = req.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         req.reason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         req.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         req.project?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const tabs: { key: TabType; label: string; count: number }[] = [
    { key: 'all', label: 'All Requests', count: userRequests.length },
    { key: 'draft', label: 'Draft', count: userRequests.filter(r => r.status === 'draft').length },
    { key: 'pending', label: 'Pending', count: userRequests.filter(r => r.status === 'pending').length },
    { key: 'approved', label: 'Approved', count: userRequests.filter(r => r.status === 'approved').length },
    { key: 'rejected', label: 'Rejected', count: userRequests.filter(r => r.status === 'rejected').length },
    { key: 'funded', label: 'Funded', count: userRequests.filter(r => r.status === 'funded').length },
  ];

  const totalAmount = userRequests.reduce((sum, r) => sum + parseFloat(r.total_amount || '0'), 0);

  // Handle view request
  const handleViewRequest = (request: Request) => {
    setSelectedRequest(request);
    setViewModalOpen(true);
  };

  // Handle edit request
  const handleEditRequest = (request: Request) => {
    if (request.status === 'draft') {
      setSelectedRequest(request);
      if (request.type === 'expense') {
        setEditExpenseModalOpen(true);
      } else {
        setEditPrebookModalOpen(true);
      }
    } else {
      alert('Only draft requests can be edited.');
    }
  };

  // Handle save edited request
  const handleSaveEdit = async (formData: any) => {
    if (!selectedRequest) return;
    
    try {
      setError(null);
      setActionLoading(selectedRequest.id);
      
      // Call your API to update the request
      const response = await requestService.updateRequest(selectedRequest.id, formData);
      
      if (response.success) {
        // Refresh the requests list
        const res = await requestService.getRequestsWithCategories({ user_id: Number(user?.id) }) as RequestsResponse;
        if (res.success) {
          setRequests(res.data.requests || []);
        }
        alert('Request updated successfully!');
        
        // Close the appropriate modal
        if (selectedRequest.type === 'expense') {
          setEditExpenseModalOpen(false);
        } else {
          setEditPrebookModalOpen(false);
        }
      } else {
        setError('Failed to update request');
      }
    } catch (err: any) {
      console.error('Error updating request:', err);
      setError(err.response?.data?.message || 'Failed to update request. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  // Handle submit request
  const handleSubmitRequest = async (requestId: number) => {
    try {
      setError(null);
      setActionLoading(requestId);
      
      const response = await requestService.submitRequest(requestId);
      
      if (response.success) {
        // Refresh the requests list
        const res = await requestService.getRequestsWithCategories({ user_id: Number(user?.id) }) as RequestsResponse;
        if (res.success) {
          setRequests(res.data.requests || []);
        }
        alert('Request submitted successfully!');
      } else {
        setError('Failed to submit request');
      }
    } catch (err: any) {
      console.error('Error submitting request:', err);
      setError(err.response?.data?.message || 'Failed to submit request. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  // Handle delete request
  const handleDeleteRequest = async (requestId: number) => {
    if (window.confirm('Are you sure you want to delete this request? This action cannot be undone.')) {
      try {
        setError(null);
        setActionLoading(requestId);
        
        const response = await requestService.deleteRequest(requestId);
        
        if (response.success) {
          // Remove from local state
          setRequests(prev => prev.filter(req => req.id !== requestId));
          alert('Request deleted successfully!');
        } else {
          setError('Failed to delete request');
        }
      } catch (err: any) {
        console.error('Error deleting request:', err);
        setError(err.response?.data?.message || 'Failed to delete request. Please try again.');
      } finally {
        setActionLoading(null);
      }
    }
  };

  // Handle status filter change
  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === 'All Status') {
      setActiveTab('all');
    } else {
      setActiveTab(value.toLowerCase() as TabType);
    }
  };

  // Handle type filter change
  const handleTypeFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    // You can implement type filtering logic here
    console.log('Type filter changed to:', value);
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
          <h1 className="text-2xl font-bold text-gray-900">My Requests</h1>
          <p className="text-gray-600 mt-1">Track and manage your personal expense and pre-book requests</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-red-800">{error}</span>
              </div>
              <button 
                onClick={() => setError(null)}
                className="text-red-800 hover:text-red-900"
              >
                ×
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <MetricCard
            icon={<FileText size={20} />}
            label="Total Requests"
            value={userRequests.length}
            iconColor="bg-blue-500"
          />
          <MetricCard
            icon={<Clock size={20} />}
            label="Pending"
            value={userRequests.filter(r => r.status === 'pending').length}
            iconColor="bg-yellow-500"
          />
          <MetricCard
            icon={<FileText size={20} />}
            label="Drafts"
            value={userRequests.filter(r => r.status === 'draft').length}
            iconColor="bg-gray-500"
          />
          <MetricCard
            icon={<CheckCircle size={20} />}
            label="Approved"
            value={userRequests.filter(r => r.status === 'approved').length}
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<IndianRupee size={20} />}
            label="Total Amount"
            value={`₹${totalAmount.toLocaleString()}`}
            iconColor="bg-purple-500"
          />
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your requests..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <select 
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                onChange={handleStatusFilterChange}
              >
                <option>All Status</option>
                <option>Pending</option>
                <option>Approved</option>
                <option>Rejected</option>
                <option>Funded</option>
                <option>Draft</option>
              </select>
              <select 
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                onChange={handleTypeFilterChange}
              >
                <option>All Types</option>
                <option>Expense</option>
                <option>Pre-book</option>
              </select>
            </div>
          </div>

          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-6 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === tab.key
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>

          <div className="p-4">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {loading ? 'Loading requests...' : 'No requests found'}
                </h3>
                <p className="text-gray-600">
                  {searchQuery || activeTab !== 'all' 
                    ? 'No requests match your current filters.' 
                    : 'You haven\'t created any requests yet.'}
                </p>
                {activeTab === 'all' && !searchQuery && (
                  <Button 
                    className="mt-4"
                    onClick={() => navigate('/requests/new')}
                  >
                    Create Your First Request
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRequests.map((request) => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            {request.subject || 'Untitled Request'}
                          </h3>
                          <Badge variant={request.status as any}>{request.status}</Badge>
                          <Badge variant={mapTypeToVariant(request.type)}>
                            {request.type}
                          </Badge>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">
                          {request.reason || 'No description provided'}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar size={16} />
                            <span>
                              {new Date(request.submitted_at || request.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Building2 size={16} />
                            <span>{request.department || 'No department'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Tag size={16} />
                            <span>{request.project || 'No project'}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-2xl font-bold text-gray-900">
                          ₹{parseFloat(request.total_amount || '0').toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          Request #{request.id}
                        </div>
                      </div>
                    </div>

                    {request.status === 'draft' ? (
                      <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          icon={<Eye size={16} />}
                          onClick={() => handleViewRequest(request)}
                        >
                          View
                        </Button>
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          icon={<Edit size={16} />}
                          onClick={() => handleEditRequest(request)}
                        >
                          Edit
                        </Button>
                        <Button 
                          size="sm" 
                          variant="primary" 
                          icon={<Send size={16} />}
                          onClick={() => handleSubmitRequest(request.id)}
                          disabled={actionLoading === request.id}
                        >
                          {actionLoading === request.id ? 'Submitting...' : 'Submit'}
                        </Button>
                        <Button 
                          size="sm" 
                          variant="danger" 
                          icon={<Trash2 size={16} />}
                          onClick={() => handleDeleteRequest(request.id)}
                          disabled={actionLoading === request.id}
                        >
                          {actionLoading === request.id ? 'Deleting...' : 'Delete'}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          icon={<Eye size={16} />}
                          onClick={() => handleViewRequest(request)}
                        >
                          View Details
                        </Button>
                        <div className="text-sm text-gray-600 ml-4">
                          Current Stage: {request.current_stage || 'N/A'}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <ViewRequestModal
        request={selectedRequest}
        isOpen={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
      />
      
      <EditExpenseRequestModal
        request={selectedRequest}
        isOpen={editExpenseModalOpen}
        onClose={() => setEditExpenseModalOpen(false)}
        onSave={handleSaveEdit}
      />

      <EditPrebookRequestModal
        request={selectedRequest}
        isOpen={editPrebookModalOpen}
        onClose={() => setEditPrebookModalOpen(false)}
        onSave={handleSaveEdit}
      />
    </Layout>
  );
}
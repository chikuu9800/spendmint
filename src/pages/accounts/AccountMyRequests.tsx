import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { FileText, Clock, CheckCircle, IndianRupee, Search, Eye, CreditCard as Edit, Send, Trash2, Calendar, Building2, Tag } from 'lucide-react';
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

export function MyRequests() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    total_requests: 0,
    pending_requests: 0,
    draft_requests: 0,
    approved_this_month: 0,
    total_amount: 0
  });

  // Fetch requests and stats
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const res = await requestService.getRequestsWithCategories({ 
          user_id: Number(user?.id) 
        }) as RequestsResponse;

        if (res.success) {
          // Handle different response structures
          let userRequests: Request[] = [];
          
          if (Array.isArray(res.data)) {
            userRequests = res.data;
          } else if (res.data && typeof res.data === 'object') {
            userRequests = res.data.requests || [];
          }
          
          setRequests(userRequests);
          
          // Calculate stats from the requests
          const calculatedStats = {
            total_requests: userRequests.length,
            pending_requests: userRequests.filter(r => r.status === 'pending').length,
            draft_requests: userRequests.filter(r => r.status === 'draft').length,
            approved_this_month: userRequests.filter(r => r.status === 'approved').length,
            total_amount: userRequests.reduce((sum, r) => sum + parseFloat(r.total_amount || '0'), 0)
          };
          setStats(calculatedStats);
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
    
    if (user?.id) {
      fetchRequests();
    }
  }, [user?.id]);

  // Filter requests based on tab and search
  const filteredRequests = requests.filter(req => {
    const matchesTab = activeTab === 'all' || req.status === activeTab;
    const matchesSearch = req.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         req.reason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         req.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         req.project?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const tabs: { key: TabType; label: string; count: number }[] = [
    { key: 'all', label: 'All Requests', count: requests.length },
    { key: 'draft', label: 'Draft', count: requests.filter(r => r.status === 'draft').length },
    { key: 'pending', label: 'Pending', count: requests.filter(r => r.status === 'pending').length },
    { key: 'approved', label: 'Approved', count: requests.filter(r => r.status === 'approved').length },
    { key: 'rejected', label: 'Rejected', count: requests.filter(r => r.status === 'rejected').length },
    { key: 'funded', label: 'Funded', count: requests.filter(r => r.status === 'funded').length },
  ];

  // Handle view request details
  const handleViewRequest = (request: Request) => {
    console.log('Viewing request:', request.id);
    // Navigate to request details page
    navigate(`/requests/${request.id}`);
  };

  // Handle edit request
  const handleEditRequest = (request: Request) => {
    console.log('Editing request:', request.id);
    // Navigate to edit request page
    if (request.status === 'draft') {
      navigate(`/requests/edit/${request.id}`);
    } else {
      // For non-draft requests, show message or redirect to view
      alert('Only draft requests can be edited.');
    }
  };

  // Handle submit request
  const handleSubmitRequest = async (id: number) => {
    try {
      setError(null);
      const response = await requestService.submitRequest(id);
      
      if (response.success) {
        // Refresh the requests list
        const requestsResponse = await requestService.getRequestsWithCategories({ 
          user_id: Number(user?.id) 
        }) as RequestsResponse;

        if (requestsResponse.success) {
          let userRequests: Request[] = [];
          
          if (Array.isArray(requestsResponse.data)) {
            userRequests = requestsResponse.data;
          } else if (requestsResponse.data && typeof requestsResponse.data === 'object') {
            userRequests = requestsResponse.data.requests || [];
          }
          
          setRequests(userRequests);
        }
        
        alert('Request submitted successfully!');
      } else {
        setError('Failed to submit request');
      }
    } catch (err: any) {
      console.error('Error submitting request:', err);
      setError(err.response?.data?.message || 'Failed to submit request. Please try again.');
    }
  };

  // Handle delete request
  const handleDeleteRequest = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this request? This action cannot be undone.')) {
      try {
        setError(null);
        const response = await requestService.deleteRequest(id);
        
        if (response.success) {
          // Remove from local state
          setRequests(prev => prev.filter(req => req.id !== id));
          alert('Request deleted successfully!');
        } else {
          setError('Failed to delete request');
        }
      } catch (err: any) {
        console.error('Error deleting request:', err);
        setError(err.response?.data?.message || 'Failed to delete request. Please try again.');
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
          <p className="text-gray-600 mt-1">Manage and track your expense and pre-book requests</p>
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
            value={stats.total_requests}
            iconColor="bg-blue-500"
          />
          <MetricCard
            icon={<Clock size={20} />}
            label="Pending"
            value={stats.pending_requests}
            iconColor="bg-yellow-500"
          />
          <MetricCard
            icon={<FileText size={20} />}
            label="Drafts"
            value={stats.draft_requests}
            iconColor="bg-gray-500"
          />
          <MetricCard
            icon={<CheckCircle size={20} />}
            label="Approved"
            value={stats.approved_this_month}
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<IndianRupee size={20} />}
            label="Total Amount"
            value={`₹${stats.total_amount.toLocaleString()}`}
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
                  placeholder="Search by subject, reason, department, or project..."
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

                    <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                      <Button 
                        size="sm" 
                        variant="secondary" 
                        icon={<Eye size={16} />}
                        onClick={() => handleViewRequest(request)}
                      >
                        View
                      </Button>
                      
                      {request.status === 'draft' && (
                        <>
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
                          >
                            Submit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="danger" 
                            icon={<Trash2 size={16} />}
                            
                            onClick={() => handleDeleteRequest(request.id)}
                            
                          >
                            Delete
                          </Button>
                        </>
                      )}
                      
                      {request.status !== 'draft' && (
                        <div className="text-sm text-gray-600 ml-4">
                          Current Stage: {request.current_stage || 'N/A'}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
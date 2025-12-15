import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { Clock, AlertCircle, CheckCircle, IndianRupee, Search, Eye, Calendar, Building2, User, XCircle, RotateCcw, ShieldAlert } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { requestService } from '../../services/requestService';
import type { Request } from '../../types/api';
import { useAuth } from '../../contexts/AuthContext';

type TabType = 'all' | 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';
type TabType2 = 'all' | 'expense' | 'pre-book';

export function ApproverQueue() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [comment, setComment] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [type, settype] = useState<TabType2>('all');

  // Fetch pending requests for approval
  useEffect(() => {
    const fetchPendingRequests = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log('=== FETCHING PENDING REQUESTS ===');
        console.log('Current user:', user);

        // Try different approaches to get pending requests
        const response = await requestService.getRequests({
          status:"all"
        });

        console.log('=== RAW API RESPONSE ===', response);

        if (response.success) {
          let requestsData: Request[] = [];

          // Handle different response structures
          if (Array.isArray(response.data)) {
            requestsData = response.data;
            console.log('Data is array:', requestsData);
          } else if (response.data && typeof response.data === 'object') {
            // Try common response structures
            if ('requests' in response.data) {
              requestsData = response.data.requests || [];
              console.log('Found requests in data.requests:', requestsData);
            } else if ('data' in response.data) {
              requestsData = response.data.data || [];
              console.log('Found requests in data.data:', requestsData);
            } else if ('items' in response.data) {
              requestsData = response.data.items || [];
              console.log('Found requests in data.items:', requestsData);
            } else {
              // If no specific structure, try to use the object values
              requestsData = Object.values(response.data);
              console.log('Using object values as requests:', requestsData);
            }
          }

          console.log('=== FINAL REQUESTS DATA ===', requestsData);

          if (requestsData.length === 0) {
            console.log('No requests found in the response');
          }

          // For now, set all requests - you can add filtering logic later
          setRequests(requestsData);
        } else {
          console.error('API returned success: false', response);
          setError(response.error || 'Failed to fetch requests from API');
        }
      } catch (err: any) {
        console.error('=== ERROR FETCHING REQUESTS ===', err);
        console.error('Error message:', err.message);
        console.error('Error response:', err.response);

        let errorMessage = 'Failed to fetch requests. ';

        if (err.response?.status === 401) {
          errorMessage += 'Authentication failed. Please log in again.';
        } else if (err.response?.status === 403) {
          errorMessage += 'You do not have permission to view these requests.';
        } else if (err.response?.status === 404) {
          errorMessage += 'API endpoint not found. Please check the URL.';
        } else if (err.message === 'Network Error') {
          errorMessage += 'Network error. Please check your connection.';
        } else if (err.response?.data?.message) {
          errorMessage += err.response.data.message;
        } else if (err.message) {
          errorMessage += err.message;
        }

        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchPendingRequests();
    } else {
      setLoading(false);
      setError('User not authenticated');
    }
  }, [user?.id]);

  // Calculate metrics
  const pendingRequests = requests.filter(r => r.status === 'pending');
  const approvedToday = 0; // Placeholder
  const totalPending = pendingRequests.reduce((sum, r) => sum + parseFloat(r.total_amount || '0'), 0);
  const highPriorityCount = pendingRequests.filter(r => r.priority === 'high').length;

  const filteredRequests = requests.filter(req => {
    const matchesTab = activeTab === 'all' || req.status === activeTab;
    const matchesType = type === 'all' || req.type === type;
    const matchesSearch = req.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.department?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTab && matchesSearch && matchesType;
  }
  );
console.log('Filtered requests count:', requests.length,requests);
  // Test function to check API manually
  const testApiCall = async () => {
    try {
      console.log('=== MANUAL API TEST ===');
      const testResponse = await fetch('/api/requests?status', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        }
      });
      console.log('Manual test response:', testResponse);
      const testData = await testResponse.json();
      console.log('Manual test data:', testData);
    } catch (err) {
      console.error('Manual test error:', err);
    }
  };

  // Refresh data
  const refreshData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await requestService.getRequests({
        status: 'all'
      });

      if (response.success) {
        let requestsData: Request[] = [];

        if (Array.isArray(response.data)) {
          requestsData = response.data;
        } else if (response.data && typeof response.data === 'object' && 'requests' in response.data) {
          requestsData = response.data.requests || [];
        }

        setRequests(requestsData);
      } else {
        setError(response.error || 'Failed to refresh requests');
      }
    } catch (err: any) {
      console.error('Error refreshing data:', err);
      setError('Failed to refresh data');
    } finally {
      setLoading(false);
    }
  };

  // Unified action handler
  const handleRequestAction = async (requestId: number, action: 'approve' | 'reject' | 'send_back') => {
    try {
      setActionLoading(requestId);
      setError(null);

      console.log(`Processing ${action} for request ${requestId}`, {
        comment,
        user: user?.id
      });

      let response;

      switch (action) {
        case 'approve':
          response = await requestService.approveRequest(requestId, comment);
          break;
        case 'reject':
          response = await requestService.rejectRequest(requestId, comment);
          break;
        case 'send_back':
          response = await requestService.sendBackRequest(requestId, comment);
          break;
        default:
          throw new Error(`Unknown action: ${action}`);
      }

      console.log('Action response:', response);

      if (response.success) {
        setRequests(prev => prev.filter(req => req.id !== requestId));

        if (selectedRequest?.id === requestId) {
          setSelectedRequest(null);
        }

        setComment('');

        const actionMessages = {
          approve: 'Request approved successfully!',
          reject: 'Request rejected successfully!',
          send_back: 'Request sent back for changes successfully!'
        };

        alert(actionMessages[action]);
      } else {
        const errorMsg = response.error || `Failed to ${action} request`;
        setError(errorMsg);
      }
    } catch (err: any) {
      console.error(`Error ${action}ing request:`, err);

      let errorMessage = `Failed to ${action} request. `;

      if (err.response?.status === 422) {
        errorMessage = 'Validation error: ';
        if (err.response?.data?.errors) {
          const validationErrors = Object.values(err.response.data.errors).flat();
          errorMessage += validationErrors.join(', ');
        } else if (err.response?.data?.message) {
          errorMessage += err.response.data.message;
        }
      } else if (err.response?.status === 403) {
        errorMessage = 'Access denied. You may not have permission to perform this action.';
      } else if (err.response?.status === 404) {
        errorMessage = 'Request not found. It may have been already processed.';
      } else if (err.message) {
        errorMessage += err.message;
      }

      setError(errorMessage);
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveRequest = async (requestId: number) => {
    await handleRequestAction(requestId, 'approve');
  };

  const handleRejectRequest = async (requestId: number) => {
    await handleRequestAction(requestId, 'reject');
  };

  const handleSendBack = async (requestId: number) => {
    await handleRequestAction(requestId, 'send_back');
  };

  // Filter handlers
  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    console.log('Status filter changed to:', value);
  };


  const handlePriorityFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    console.log('Priority filter changed to:', value);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-4 text-gray-600">Loading requests...</span>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Approver Queue</h1>
            <p className="text-gray-600 mt-1">
              Review and approve team requests • Logged in as: {user?.name} ({user?.role})
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={testApiCall}
            >
              Test API
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon={<RotateCcw size={16} />}
              onClick={refreshData}
              disabled={loading}
            >
              Refresh
            </Button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-red-800">Error</span>
                  <button
                    onClick={() => setError(null)}
                    className="text-red-800 hover:text-red-900"
                  >
                    ×
                  </button>
                </div>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <div className="mt-2 text-xs text-red-600">
                  <p>User ID: {user?.id}</p>
                  <p>Role: {user?.role}</p>
                  <p>If this persists, check browser console for details.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <MetricCard
            icon={<Clock size={20} />}
            label="Pending Review"
            value={pendingRequests.length}
            subtitle="Your approval queue"
            iconColor="bg-yellow-500"
          />
          <MetricCard
            icon={<AlertCircle size={20} />}
            label="High Priority"
            value={highPriorityCount}
            subtitle="Urgent requests"
            iconColor="bg-red-500"
          />
          <MetricCard
            icon={<CheckCircle size={20} />}
            label="Approved Today"
            value={approvedToday}
            subtitle="Completed approvals"
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<IndianRupee size={20} />}
            label="Total Pending"
            value={`₹${totalPending.toLocaleString()}`}
            subtitle="Amount awaiting approval"
            iconColor="bg-blue-500"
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
                  placeholder="Search by subject, requester, or department..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <select
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                onChange={(e) => setActiveTab(e.target.value as TabType)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <select
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                onChange={(e) => settype(e.target.value as TabType2)}
              >
                <option value="all">All Types</option>
                <option value="expense">Expense</option>
                <option value="pre-book">Pre-book</option>
              </select>

            </div>
          </div>

          <div className="p-4">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {requests.length === 0 ? 'No requests found' : 'No pending requests in your queue'}
                </h3>
                <p className="text-gray-600">
                  {requests.length === 0
                    ? 'No requests were returned from the API. Check the console for details.'
                    : searchQuery
                      ? 'No pending requests match your search criteria.'
                      : 'There are no requests pending your approval at the moment.'}
                </p>
                {requests.length > 0 && (
                  <div className="mt-4 text-sm text-gray-500">
                    <p>Total requests loaded: {requests.length}</p>
                    <p>Pending requests: {pendingRequests.length}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRequests.map((request) => (
                  <div key={request.id} id={request.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            {request.subject || 'Untitled Request'}
                          </h3>
                          <Badge variant={request.status as any}>{request.status}</Badge>
                          <Badge variant={request.type === 'pre-book' ? 'prebook' : 'expense'}>
                            {request.type}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <User size={16} />
                            <span>{request.user?.name || 'Unknown User'}</span>
                          </div>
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
                        </div>
                        <p className="text-gray-600 text-sm mb-2">
                          {request.reason || 'No description provided'}
                        </p>
                        <div className="flex items-center gap-2 text-sm">
                          <AlertCircle size={16} className="text-yellow-600" />
                          <span className="text-gray-600">Urgency: Standard processing</span>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-xs text-gray-500 mb-1">Amount</div>
                        <div className="text-2xl font-bold text-gray-900">
                          ₹{parseFloat(request.total_amount || '0').toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Eye size={16} />}
                          onClick={() => setSelectedRequest(request)}
                        >
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="success"
                          icon={<CheckCircle size={16} />}
                          onClick={() => handleApproveRequest(request.id)}
                          disabled={actionLoading === request.id}
                        >
                          {actionLoading === request.id ? 'Approving...' : 'Approve'}
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          icon={<XCircle size={16} />}
                          onClick={() => handleRejectRequest(request.id)}
                          disabled={actionLoading === request.id}
                        >
                          {actionLoading === request.id ? 'Rejecting...' : 'Reject'}


                        </Button>

                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedRequest && (
        <Modal
          isOpen={!!selectedRequest}
          onClose={() => setSelectedRequest(null)}
          title="Request Details"
          size="lg"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Request Information</h3>
                  <div className="mt-2 space-y-2">
                    <p className="text-lg font-semibold text-gray-900">{selectedRequest.subject}</p>
                    <p className="text-sm text-gray-600">{selectedRequest.reason}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500">Requester Details</h3>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm text-gray-900">
                      <User className="inline-block w-4 h-4 mr-2" />
                      {selectedRequest.user?.name}
                    </p>
                    <p className="text-sm text-gray-900">
                      <Building2 className="inline-block w-4 h-4 mr-2" />
                      {selectedRequest.department}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500">Request Timeline</h3>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm text-gray-900">
                      <Calendar className="inline-block w-4 h-4 mr-2" />
                      Submitted: {new Date(selectedRequest.submitted_at || selectedRequest.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Financial Details</h3>
                  <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">
                      ₹{parseFloat(selectedRequest.total_amount || '0').toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">Total Amount</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500">Status Information</h3>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedRequest.status as any}>{selectedRequest.status}</Badge>
                      <Badge variant={selectedRequest.type === 'pre-book' ? 'prebook' : 'expense'}>
                        {selectedRequest.type}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-sm font-medium text-gray-700">Current Stage:</span>
                      <span className="text-sm text-gray-900 bg-gray-100 px-2 py-1 rounded">
                        {selectedRequest.current_stage || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 mt-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Action Comment</h3>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add your comment here..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                rows={3}
              />
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSelectedRequest(null)}
                >
                  Close
                </Button>
                <Button
                  size="sm"
                  variant="success"
                  icon={<CheckCircle size={16} />}
                  onClick={() => {
                    handleApproveRequest(selectedRequest.id);
                    setSelectedRequest(null);
                  }}
                  disabled={actionLoading === selectedRequest.id}
                >
                  {actionLoading === selectedRequest.id ? 'Approving...' : 'Approve'}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  icon={<XCircle size={16} />}
                  onClick={() => {
                    handleRejectRequest(selectedRequest.id);
                    setSelectedRequest(null);
                  }}
                  disabled={actionLoading === selectedRequest.id}
                >
                  {actionLoading === selectedRequest.id ? 'rejecting...' : 'reject'}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<RotateCcw size={16} />}
                  onClick={() => {
                    handleSendBack(selectedRequest.id);
                    setSelectedRequest(null);
                  }}
                  disabled={actionLoading === selectedRequest.id}
                >
                  {actionLoading === selectedRequest.id ? 'send_back...' : 'send_back'}
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
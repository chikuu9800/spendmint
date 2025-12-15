import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { Clock, IndianRupee, CheckCircle, CreditCard, Search, Eye, User, Calendar, Building2, } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { requestService } from '../../services/requestService';
import type { Request } from '../../types/api';
import { Modal } from './../../components/Modal';


type TabType = 'all' | 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';
type TabType2 = 'all' | 'expense' | 'pre-book';
// Define the expected API response structure
interface RequestsResponse {
  success: boolean;
  data: Request[] | {
    requests?: Request[];
    [key: string]: any;
  };
  message?: string;
}

export function AccountsQueue() {
  const [searchQuery, setSearchQuery] = useState('');
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [comment, setComment] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [type, settype] = useState<TabType2>('all');
  // Fetch pending requests from API
  useEffect(() => {
    const fetchPendingRequests = async () => {
      try {
        setLoading(true);
        setError(null);

        // Use the getRequests method with status filter for approved requests ready to fund
        const response = await requestService.getRequests({
          status: 'approved'
        }) as RequestsResponse;

        if (response.success) {
          // Handle different possible response structures
          let requestsData: Request[] = [];

          if (Array.isArray(response.data)) {
            requestsData = response.data;
          } else if (response.data && typeof response.data === 'object' && 'requests' in response.data) {
            requestsData = response.data.requests || [];
          }

          setRequests(requestsData);
        } else {
          setError('Failed to load requests');
        }

      } catch (err: any) {
        console.error('Error fetching pending requests:', err);
        setError(err.response?.data?.message || 'Failed to fetch requests. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchPendingRequests();
  }, []);

  // Calculate metrics
  const readyToFund = requests.filter(r => r.status === 'approved');
  const totalAmount = readyToFund.reduce((sum, r) => sum + parseFloat(r.total_amount || '0'), 0);

  // For funded today, you might need a separate API call or calculate from existing data
  const fundedToday = requests
    .filter(r => r.status === 'funded' && isToday(new Date(r.updated_at)))
    .reduce((sum, r) => sum + parseFloat(r.total_amount || '0'), 0);

  const filteredRequests = readyToFund.filter((req) => {
    const matchesTab = activeTab === 'all' || req.status === activeTab;
    const matchesType = type === 'all' || req.type === type;
    const matchesSearch =req.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.department?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch && matchesType;
  });


  // Helper function to check if date is today
  function isToday(date: Date) {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }

  // Handle fund request
  const handleFundRequest = async (id: number) => {
    try {
      setError(null);
      await requestService.fundRequest(id);

      // Refresh the data after funding
      const response = await requestService.getRequests({ status: 'approved' }) as RequestsResponse;
      if (response.success) {
        let requestsData: Request[] = [];

        if (Array.isArray(response.data)) {
          requestsData = response.data;
        } else if (response.data && typeof response.data === 'object' && 'requests' in response.data) {
          requestsData = response.data.requests || [];
        }

        setRequests(requestsData);
      }
    } catch (err: any) {
      console.error('Error funding request:', err);
      setError(err.response?.data?.message || 'Failed to fund request');
    }
  };

  // Handle view details
  const handleViewDetails = (request: Request) => {
    console.log('View details for request:', request.id);
    // Navigate to request details page
    // navigate(`/requests/${request.id}`);
  };

  // Handle bulk fund action
  const handleBulkFund = async () => {
    try {
      setError(null);
      const approvedRequests = requests.filter(r => r.status === 'approved');

      if (approvedRequests.length === 0) {
        setError('No approved requests to fund');
        return;
      }

      // Fund all approved requests
      const fundPromises = approvedRequests.map(request =>
        requestService.fundRequest(request.id)
      );

      await Promise.all(fundPromises);

      // Refresh the data after bulk funding
      const response = await requestService.getRequests({ status: 'approved' }) as RequestsResponse;
      if (response.success) {
        let requestsData: Request[] = [];

        if (Array.isArray(response.data)) {
          requestsData = response.data;
        } else if (response.data && typeof response.data === 'object' && 'requests' in response.data) {
          requestsData = response.data.requests || [];
        }

        setRequests(requestsData);
      }
    } catch (err: any) {
      console.error('Error in bulk funding:', err);
      setError(err.response?.data?.message || 'Failed to fund requests');
    }
  };

  // Handle export action
  const handleExport = async () => {
    try {
      setError(null);
      // This would typically export the data to Excel/CSV
      // For now, we'll just log the data
      console.log('Exporting requests:', requests);

      // Create a simple CSV export
      const csvData = requests.map(request => ({
        ID: request.id,
        Subject: request.subject || 'N/A',
        Requester: request.user?.name || 'N/A',
        Department: request.department || 'N/A',
        Amount: request.total_amount || '0',
        Status: request.status,
        Created: new Date(request.created_at).toLocaleDateString()
      }));

      // Convert to CSV string
      const csvString = [
        Object.keys(csvData[0]).join(','),
        ...csvData.map(row => Object.values(row).join(','))
      ].join('\n');

      // Download CSV
      const blob = new Blob([csvString], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `accounts-queue-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

    } catch (err: any) {
      console.error('Error exporting data:', err);
      setError(err.response?.data?.message || 'Failed to export data');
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
          <h1 className="text-2xl font-bold text-gray-900">Accounts Queue</h1>
          <p className="text-gray-600 mt-1">Manage disbursements and funding for approved requests</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-red-800">{error}</span>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => window.location.reload()}
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <MetricCard
            icon={<Clock size={20} />}
            label="Ready to Fund"
            value={readyToFund.length}
            subtitle="Approved requests"
            iconColor="bg-yellow-500"
          />
          <MetricCard
            icon={<IndianRupee size={20} />}
            label="Total to Disburse"
            value={`₹${totalAmount.toLocaleString()}`}
            subtitle="Pending disbursement"
            iconColor="bg-blue-500"
          />
          <MetricCard
            icon={<CheckCircle size={20} />}
            label="Funded Today"
            value={`₹${fundedToday.toLocaleString()}`}
            subtitle="Amount disbursed"
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<CreditCard size={20} />}
            label="Transactions"
            value={requests.filter(r => r.status === 'funded').length}
            subtitle="Completed funding"
            iconColor="bg-purple-500"
          />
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
                  placeholder="Search by subject, requester, or department..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div className="flex gap-2">
                <select onChange={(e) => setActiveTab(e.target.value as TabType)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                  <option value="all">All Status</option>
                  <option value="approved">Approved</option>
                  <option value="funded">Funded</option>
                </select>
                <select onChange={(e) => settype(e.target.value as TabType2)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                  <option value="all">All Types</option>
                  <option value="expense">Expense</option>
                  <option value="pre-book">Pre-book</option>
                </select>
                {/* <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                  <option>All Payment Methods</option>
                  <option>Bank Transfer</option>
                  <option>Cash</option>
                </select> */}
              </div>
            </div>
          </div>

          <div className="p-4 bg-blue-50 border-b border-blue-200 flex items-center justify-between">
            <span className="text-sm text-blue-900">
              {readyToFund.length} requests ready for funding <span className="font-bold">Total: ₹{totalAmount.toLocaleString()}</span>
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={handleExport}
              >
                Export
              </Button>
              <Button
                size="sm"
                variant="success"
                onClick={handleBulkFund}
              >
                Bulk Fund
              </Button>
            </div>
          </div>

          <div className="p-4">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {loading ? 'Loading requests...' : 'No requests ready for funding'}
                </h3>
                <p className="text-gray-600">
                  {searchQuery
                    ? 'No approved requests match your search.'
                    : 'There are no approved requests ready for funding at the moment.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRequests.map((request) => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">{request.subject || 'Untitled Request'}</h3>
                          <Badge variant={request.status}>{request.status}</Badge>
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
                              Approved: {request.submitted_at
                                ? new Date(request.submitted_at).toLocaleDateString()
                                : new Date(request.created_at).toLocaleDateString()
                              }
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Building2 size={16} />
                            <span>{request.department || 'No department'}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CreditCard size={16} />
                          <span>Bank Transfer • Project: {request.project || 'No project'}</span>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-xs text-gray-500 mb-1">Amount</div>
                        <div className="text-2xl font-bold text-gray-900">
                          ₹{parseFloat(request.total_amount || '0').toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">Request #{request.id}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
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
                        icon={<IndianRupee size={16} />}
                        onClick={() => handleFundRequest(request.id)}
                      >
                        Fund
                      </Button>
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

              </div>
            </div>
          </div>
        </Modal>
      )}
    </Layout>

  );
}
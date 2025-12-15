import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { FileText, Clock, CheckCircle, IndianRupee, Search, Eye, CreditCard as Edit, Send, Trash2, Calendar, Building2, Tag } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { requestService } from '../../services/requestService';
import type { Request, RequestFilters } from '../../types/api';
import { Modal } from '../../components/Modal';


type TabType = 'all' | 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';

export function MyRequests() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedType, setSelectedType] = useState<'all' | 'expense' | 'pre-book'>('all');
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);


  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const filters: RequestFilters = {
          my_requests: true,
          search: searchQuery || undefined,
          status: activeTab === 'all' ? undefined : activeTab,
          type: selectedType === 'all' ? undefined : selectedType,
          page: currentPage,
          per_page: 10
        };

        console.log('Fetching requests with filters:', filters);
        const response = await requestService.getRequests(filters);
        console.log('Full API Response:', JSON.stringify(response, null, 2));

        if (!response) {
          console.error('No response received from API');
          setError('No response received from API');
          return;
        }

        if (response.success && Array.isArray(response.data)) {
          console.log('Setting requests:', response.data);
          setRequests(response.data);
        } else if (response.success && response.data) {
          console.log('Setting single request as array:', [response.data as Request]);
          setRequests([response.data as Request]);
        } else {
          console.error('Invalid response format:', response);
          setError(response.message || 'Failed to fetch requests');
        }
      } catch (err) {
        console.error('Error fetching requests:', err);
        setError(err instanceof Error ? err.message : 'An error occurred while fetching requests');
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.id) {
      fetchRequests();
    }
  }, [user?.id, activeTab, searchQuery, selectedType, currentPage]);

  const filteredRequests = requests; // API already handles filtering

  const tabs: { key: TabType; label: string; count: number }[] = [
    { key: 'all', label: 'All Requests', count: requests.length },
    { key: 'draft', label: 'Draft', count: requests.filter(r => r.status === 'draft').length },
    { key: 'pending', label: 'Pending', count: requests.filter(r => r.status === 'pending').length },
    { key: 'approved', label: 'Approved', count: requests.filter(r => r.status === 'approved').length },
    { key: 'rejected', label: 'Rejected', count: requests.filter(r => r.status === 'rejected').length },
    { key: 'funded', label: 'Funded', count: requests.filter(r => r.status === 'funded').length },
  ];

  const totalAmount = requests.reduce((sum, r) => sum + parseFloat(r.total_amount), 0);

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedType(e.target.value as 'all' | 'expense' | 'pre-book');
    setCurrentPage(1); // Reset to first page when changing type
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Requests</h1>
          <p className="text-gray-600 mt-1">Manage and track your expense and pre-book requests</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <MetricCard
            icon={<FileText size={20} />}
            label="Total Requests"
            value={requests.length}
            iconColor="bg-blue-500"
          />
          <MetricCard
            icon={<Clock size={20} />}
            label="Pending"
            value={requests.filter(r => r.status === 'pending').length}
            iconColor="bg-yellow-500"
          />
          <MetricCard
            icon={<FileText size={20} />}
            label="Drafts"
            value={requests.filter(r => r.status === 'draft').length}
            iconColor="bg-gray-500"
          />
          <MetricCard
            icon={<CheckCircle size={20} />}
            label="Approved"
            value={requests.filter(r => r.status === 'approved').length}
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
                  placeholder="Search requests..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <select
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={selectedType}
                onChange={handleTypeChange}
              >
                <option value="all">All Types</option>
                <option value="expense">Expense</option>
                <option value="pre-book">Pre-book</option>
              </select>
            </div>
          </div>

          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-6 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${activeTab === tab.key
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
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <h3 className="text-lg font-medium text-red-600 mb-2">Error</h3>
                <p className="text-gray-600">{error}</p>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No requests found</h3>
                <p className="text-gray-600">No requests match your current filters.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRequests.map((request) => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">{request.subject || 'No Subject'}</h3>
                          <Badge variant={request.status}>{request.status}</Badge>
                          <Badge variant={request.type === 'pre-book' ? 'prebook' : 'expense'}>{request.type}</Badge>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{request.reason || 'No description'}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar size={16} />
                            <span>{request.submitted_at || 'Not submitted'}</span>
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
                        <div className="text-2xl font-bold text-gray-900">₹{parseFloat(request.total_amount).toLocaleString()}</div>
                      </div>
                    </div>

                    {request.status === 'draft' ? (
                      <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                        <Button  size="sm" variant="secondary" icon={<Eye size={16} />}>View</Button>
                        <Button size="sm" variant="secondary" icon={<Edit size={16} />}>Edit</Button>
                        <Button size="sm" variant="primary" icon={<Send size={16} />}>Submit</Button>
                        <Button size="sm" variant="danger" icon={<Trash2 size={16} />}>Delete</Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                        <Button  size="sm" variant="primary" icon={<Eye size={16} />}>View Details</Button>
                        <div className="text-sm text-gray-600 ml-4">Current Stage: {request.current_stage}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {requests.length > 0 && (
            <div className="flex justify-center items-center gap-2 py-4 border-t border-gray-200">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded ${currentPage === 1
                    ? 'bg-gray-100 text-gray-400'
                    : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                  }`}
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {currentPage}
              </span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-3 py-1 rounded bg-blue-50 text-blue-600 hover:bg-blue-100"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
      
    </Layout>

  );
}

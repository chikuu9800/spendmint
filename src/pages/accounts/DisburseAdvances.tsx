import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import {
  IndianRupee,
  Clock,
  Users,
  Search,
  Eye,
  User,
  Calendar,
  Building2,
  CheckCircle,
} from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { requestService } from '../../services/requestService';
import type { Request } from '../../types/api';
import { Modal } from './../../components/Modal';

type TabType = 'all' | 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';

export function DisburseAdvances() {
  const [searchQuery, setSearchQuery] = useState('');
  const [advances, setAdvances] = useState<Request[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [selectedDept, setSelectedDept] = useState('All');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [comment, setComment] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);

  // Fetch data on mount
  useEffect(() => {
    const fetchAdvances = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await requestService.getRequests({ status: 'approved' });

        if (res.success) {
          const requestsData = Array.isArray(res.data)
            ? res.data
            : res.data.requests || [];
          setAdvances(requestsData);
        } else {
          setError('Failed to load approved requests');
        }
      } catch (err: any) {
        console.error('Error fetching advances:', err);
        setError(err.response?.data?.message || 'Failed to fetch advances');
      } finally {
        setLoading(false);
      }
    };

    fetchAdvances();
  }, []);

  // Metrics
  const totalRequests = advances.length;
  const readyForFunding = advances.filter((a) => a.status === 'approved').length;
  const totalAmount = advances.reduce(
    (sum, a) => sum + parseFloat(a.total_amount || '0'),
    0
  );
  const departments = new Set(advances.map((a) => a.department)).size;

  // Filtering logic
  const filteredAdvances = advances.filter((adv) => {
    const matchesTab = activeTab === 'all' || adv.status === activeTab;
    const matchesDept = selectedDept === 'All' || adv.department === selectedDept;
    const matchesSearch =
      adv.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      adv.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      adv.status?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesDept && matchesSearch;
  });

  // Handle fund request
  const handleFundRequest = async (id: number) => {
    try {
      setError('');
      setSuccess('');
      await requestService.fundRequest(id);
      setSuccess('Request funded successfully ✅');

      // Refresh the data
      const response = await requestService.getRequests({ status: 'approved' });
      if (response.success) {
        const requestsData = Array.isArray(response.data)
          ? response.data
          : response.data.requests || [];
        setAdvances(requestsData);
      }
    } catch (err: any) {
      console.error('Error funding request:', err);
      setError(err.response?.data?.message || 'Failed to fund request');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Disburse Advances</h1>
          <p className="text-gray-600 mt-1">
            Review and fund approved advance requests
          </p>
        </div>

        {/* Error or Success Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-red-800">{error}</span>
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

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex items-center gap-2 text-green-800">
            <CheckCircle size={18} /> <span>{success}</span>
          </div>
        )}

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <MetricCard
            icon={<IndianRupee size={20} />}
            label="Total Requests"
            value={totalRequests}
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<Clock size={20} />}
            label="Ready for Funding"
            value={readyForFunding}
            iconColor="bg-blue-500"
          />
          <MetricCard
            icon={<IndianRupee size={20} />}
            label="Total Amount"
            value={`₹${totalAmount.toLocaleString()}`}
            iconColor="bg-purple-500"
          />
          <MetricCard
            icon={<Users size={20} />}
            label="Departments"
            value={departments}
            iconColor="bg-yellow-500"
          />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search
                  size={20}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by employee, purpose, or ID..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              {/* Status Filter */}
              <select
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value as TabType)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="all">All</option>
                <option value="approved">Approved</option>
                <option value="funded">Funded</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>

              {/* Department Filter */}
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option>All</option>
                <option>IT</option>
                <option>Marketing</option>
                <option>Finance</option>
              </select>
            </div>
          </div>

          {/* List Section */}
          <div className="p-4">
            {loading ? (
              <div className="text-center text-gray-500 py-10">Loading...</div>
            ) : filteredAdvances.length === 0 ? (
              <div className="text-center text-gray-500 py-10">
                No requests found.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAdvances.map((advance) => (
                  <div
                    key={advance.id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <IndianRupee size={24} className="text-blue-600" />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            {advance.subject || 'Untitled Request'}
                          </h3>
                          <Badge variant={advance.status}>
                            {advance.status}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-2">
                          <div className="flex items-center gap-1">
                            <User size={16} />
                            <span>{advance.user?.name || 'Unknown User'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Building2 size={16} />
                            <span>{advance.department}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar size={16} />
                            <span>
                              {new Date(
                                advance.submitted_at || advance.created_at
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right ml-4">
                        <div className="text-2xl font-bold text-gray-900">
                          ₹{parseFloat(advance.total_amount || '0').toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Request #{advance.id}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-200">
                      <Button onClick={() => setSelectedRequest(advance)} size="sm" variant="secondary" icon={<Eye size={16} />}>
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="success"
                        icon={<IndianRupee size={16} />}
                        onClick={() => handleFundRequest(advance.id)}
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

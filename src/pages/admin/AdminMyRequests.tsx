import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { FileText, Clock, CheckCircle, IndianRupee, Search, Calendar, Building2, Tag } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../../components/Badge';
import { requestService } from '../../services/requestService';
import type { Request } from '../../types/api';

type TabType = 'all' | 'draft' | 'pending' | 'approved' | 'rejected' | 'funded';

// Helper function to map API types to Badge variants
const mapTypeToVariant = (type: string): 'expense' | 'prebook' => {
  return type === 'pre-book' ? 'prebook' : 'expense';
};

export function MyRequests() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch requests
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const res = await requestService.getRequestsWithCategories({ user_id: Number(user?.id) });
        setRequests(res.data.requests || []);
       console.log("requests", res.data.requests);
      } catch (err) {
        setError('Failed to fetch requests');
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchRequests();
  }, [user?.id]);

  const userRequests = requests;

  const filteredRequests = userRequests.filter(req => {
    const matchesTab = activeTab === 'all' || req.status === activeTab;
    const matchesSearch = req.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         req.description.toLowerCase().includes(searchQuery.toLowerCase());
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

  const totalAmount = userRequests.reduce((sum, r) => sum + r.amount, 0);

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
                  placeholder="Search requests..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                <option>All Status</option>
                <option>Pending</option>
                <option>Approved</option>
              </select>
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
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
                          <h3 className="text-lg font-bold text-gray-900">{request.title}</h3>
                          <Badge variant={request.status}>{request.status}</Badge>
                          <Badge variant={request.type}>{request.type}</Badge>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{request.description}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar size={16} />
                            <span>{request.submittedDate}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Building2 size={16} />
                            <span>{request.department}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Tag size={16} />
                            <span>{request.category}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-2xl font-bold text-gray-900">₹{request.amount.toLocaleString()}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                      <div className="text-sm text-gray-600">Current Stage: {request.currentStage || 'N/A'}</div>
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

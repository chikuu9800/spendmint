import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { IndianRupee, Clock, Users, Search, Eye, User, Calendar, Building2, RefreshCw } from 'lucide-react';
import type { Request } from '../../types/api';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { requestService } from '../../services/requestService';

type typeTab = 'all' | 'finalized' | 'funded';
type depTab = 'all' | 'IT' | 'Accounts' | 'HR';

export function FinalizeSettlements() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSettlement, setSelectedSettlement] = useState<Request | null>(null);
  const [settlements, setSettlements] = useState<Request[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedDept, setSelectedDept] = useState<depTab>('all');
  const [type, settype] = useState<typeTab>('all');

  useEffect(() => {
    const fetchSettlements = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await requestService.getRequests({ status: 'funded' });

        if (res.success) {
          const requestsData = Array.isArray(res.data)
            ? res.data
            : res.data.requests || [];
          setSettlements(requestsData);
        } else {
          setError('Failed to load funded requests');
        }
      } catch (err: any) {
        console.error('Error fetching settlements:', err);
        setError(err.response?.data?.message || 'Failed to fetch settlements');
      } finally {
        setLoading(false);
      }
    };
    fetchSettlements();
  }, []);

  const totalReconciliations = settlements.length;
  const pendingSettlement = settlements.filter(s => s.status === 'funded').length;
  const originalAmount = settlements.reduce((sum, s) => sum + parseFloat(s.total_amount || '0'), 0);
  const actualAmount = settlements.reduce((sum, s) => sum + parseFloat(s.total_amount || '0'), 0); // Using same amount for now
  const totalDifference = originalAmount - actualAmount;
  const avgDifference = totalReconciliations > 0 ? totalDifference / totalReconciliations : 0;
  const departments = new Set(settlements.map(s => s.department)).size;

  const filteredSettlements = settlements.filter(settlement => {
    const matchestype = type === 'all' || settlement.type === type;
    const matchesTab = selectedDept === 'all' || settlement.department === selectedDept;
    const matchesSearch =
    settlement.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      settlement.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesTab && matchesSearch && matchestype;
  }
  );

  // Handle finalize settlement
  const handleFinalizeSettlement = async (id: number) => {
    try {
      setError('');
      // Note: This API endpoint might need to be implemented in the backend
      // For now, we'll simulate the finalization process
      await requestService.updateRequest(id, { status: 'finalized' } as any);

      // Refresh the data after finalization
      const response = await requestService.getRequests({ status: 'funded' });
      if (response.success) {
        const requestsData = Array.isArray(response.data)
          ? response.data
          : response.data.requests || [];
        setSettlements(requestsData);
      }
    } catch (err: any) {
      console.error('Error finalizing settlement:', err);
      setError(err.response?.data?.message || 'Failed to finalize settlement');
    }
  };
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Finalize Settlements</h1>
          <p className="text-gray-600 mt-1">Review and finalize expense reconciliations</p>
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
            icon={<IndianRupee size={20} />}
            label="Total Reconciliations"
            value={totalReconciliations}
            iconColor="bg-purple-500"
          />
          <MetricCard
            icon={<Clock size={20} />}
            label="Pending Settlement"
            value={pendingSettlement}
            iconColor="bg-blue-500"
          />
          <MetricCard
            icon={<IndianRupee size={20} />}
            label="Original Amount"
            value={`₹${originalAmount.toLocaleString()}`}
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<IndianRupee size={20} />}
            label="Actual Amount"
            value={`₹${actualAmount.toLocaleString()}`}
            iconColor="bg-yellow-500"
          />
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-gray-600 mb-1">Total Difference</div>
              <div className={`text-2xl font-bold ${totalDifference > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {totalDifference > 0 ? '+' : ''}₹{totalDifference.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Average Difference</div>
              <div className={`text-2xl font-bold ${avgDifference > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {avgDifference > 0 ? '+' : ''}₹{avgDifference.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Departments</div>
              <div className="text-2xl font-bold text-gray-900">{departments}</div>
            </div>
          </div>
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
                  placeholder="Search by employee, purpose, or ID..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                <option value="all">All Status</option>
                <option value="funded">Funded</option>
                <option value="finalized">Finalized</option>
              </select>
              <select onChange={(e) => setSelectedDept(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                <option value="all">All Departments</option>
                <option value="IT">IT</option>
                <option value="Accounts">Accounts</option>
                <option value="HR">HR</option>
              </select>
            </div>
          </div>

          <div className="p-4">
            <div className="space-y-4">
              {filteredSettlements.map((settlement) => (
                <div key={settlement.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <IndianRupee size={24} className="text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{settlement.subject || 'Untitled Request'}</h3>
                        <Badge variant={settlement.status}>{settlement.status}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">Reconciliation pending</p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <User size={16} />
                          <span>{settlement.user?.name || 'Unknown User'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Building2 size={16} />
                          <span>{settlement.department}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar size={16} />
                          <span>{new Date(settlement.submitted_at || settlement.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-sm text-gray-600 mb-1">Amount: ₹{parseFloat(settlement.total_amount || '0').toLocaleString()}</div>
                      <div className="text-sm text-gray-600 mb-2">Request #{settlement.id}</div>
                      <div className="text-lg font-bold text-gray-900">
                        Ready for Settlement
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-200">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={<Eye size={16} />}
                      onClick={() => setSelectedSettlement(settlement)}
                    >
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      icon={<RefreshCw size={16} />}
                      onClick={() => handleFinalizeSettlement(settlement.id)}
                    >
                      Finalize
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {selectedSettlement && (
        <Modal
          isOpen={!!selectedSettlement}
          onClose={() => setSelectedSettlement(null)}
          title="Reconciliation Details"
          size="lg"
        >
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-600">Request ID:</div>
              <div className="font-medium">{selectedSettlement.id}</div>
              <Badge variant={selectedSettlement.status}>{selectedSettlement.status}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Employee</div>
                <div className="font-medium">{selectedSettlement.user?.name || 'Unknown User'}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Department</div>
                <div className="font-medium">{selectedSettlement.department}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="text-sm text-blue-600 mb-1">Total Amount</div>
                <div className="text-2xl font-bold text-blue-900">₹{parseFloat(selectedSettlement.total_amount || '0').toLocaleString()}</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="text-sm text-green-600 mb-1">Status</div>
                <div className="text-2xl font-bold text-green-900">{selectedSettlement.status}</div>
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-600 mb-1">Request Type</div>
              <div className="text-3xl font-bold text-gray-900">{selectedSettlement.type}</div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Submitted Date</div>
                <div className="font-medium">{new Date(selectedSettlement.submitted_at || selectedSettlement.created_at).toLocaleDateString()}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Purpose</div>
                <div className="font-medium">{selectedSettlement.subject || 'Untitled Request'}</div>
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-600 mb-2">Description</div>
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <span className="text-sm">{selectedSettlement.reason || 'No description provided'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                icon={<RefreshCw size={18} />}
                onClick={() => selectedSettlement && handleFinalizeSettlement(selectedSettlement.id)}
              >
                Finalize Settlement
              </Button>
              <Button variant="secondary" onClick={() => setSelectedSettlement(null)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
}

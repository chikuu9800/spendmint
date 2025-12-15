import { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { Clock, IndianRupee, CheckCircle, Users, FileText, Eye } from 'lucide-react';
import { Button } from '../../components/Button';
import { dashboardService } from '../../services/dashboardService';
import type { DashboardStats } from '../../types/api';
import { useNavigate } from 'react-router-dom';

export function AccountsDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    pending_requests: 0,
    approved_this_month: 0,
    approved_amount: 0,
    draft_requests: 0,
    total_requests: 0,
    rejected_requests: 0,
    funded_requests: 0,
    total_amount: 0,
    recent_activity: []
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await dashboardService.getDashboardStats();
        setStats(res.data);
      } catch (err) {
        setError('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-yellow-600" />
            <span className="text-sm text-yellow-800">
              Dashboard data may be outdated. Last updated: {new Date().toLocaleString()}
            </span>
          </div>
          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant="secondary" 
              icon={<Eye size={16} />}
              onClick={() => navigate('/accounts/my-requests')}
            >
              My Requests
            </Button>
            <Button size="sm" variant="secondary" onClick={() => window.location.reload()}>
              Refresh
            </Button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-800">{error}</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard
                icon={<Clock size={24} />}
                label="Ready to Fund"
                value={stats.funded_requests}
                subtitle="Approved requests"
                iconColor="bg-yellow-500"
              />
              
              <MetricCard
                icon={<IndianRupee size={24} />}
                label="Total to Disburse"
                value={`₹${stats.total_amount.toLocaleString()}`} // Pass the number directly: 49936584.02
                subtitle="Pending disbursement"
                iconColor="bg-blue-500"
              />
              <MetricCard
                icon={<CheckCircle size={24} />}
                label="Funded Today"
                value={`₹${stats.approved_amount.toLocaleString()}`}
                subtitle="Amount disbursed"
                iconColor="bg-green-500"
              /> 
              <MetricCard
                icon={<Users size={24} />}
                label="Department"
                value="Finance"
                subtitle="Finance"
                iconColor="bg-purple-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-6">
                  <IndianRupee size={20} className="text-green-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Funding Actions</h2>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <IndianRupee size={20} className="text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">Disburse Advances</h3>
                        <p className="text-sm text-gray-600">
                          {stats.funded_requests} requests ready for funding
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <FileText size={20} className="text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">Finalize Settlements</h3>
                        <p className="text-sm text-gray-600">{stats.funded_requests} reconciliations pending</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-6">
                  <IndianRupee size={20} className="text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Financial Summary</h2>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Amount</span>
                    <span className="font-bold text-gray-900">₹{stats.total_amount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Approved This Month</span>
                    <span className="font-bold text-blue-600">₹{stats.approved_amount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Pending</span>
                    <span className="font-bold text-gray-900">{stats.pending_requests}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
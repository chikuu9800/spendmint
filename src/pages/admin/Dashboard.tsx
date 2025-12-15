import { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { Users, IndianRupee, AlertCircle, Building2, Settings, FileText, BarChart3 } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { userService } from '../../services/userService';
import { requestService } from '../../services/requestService';
import type { DashboardStats, User } from '../../types/api';

export function AdminDashboard() {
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
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch dashboard stats
        const statsResponse = await dashboardService.getDashboardStats();
        if (statsResponse.success) {
          setStats(statsResponse.data);
        }

        // Fetch users for user count
        const usersResponse = await userService.getUsers();
        if (usersResponse.success) {
          setUsers(usersResponse.data);
        }

      } catch (err: any) {
        console.error('Error fetching dashboard data:', err);
        setError(err.response?.data?.message || 'Failed to fetch dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalUsers = users.filter(u => u.is_active).length;
  const systemSpend = stats.total_amount;
  const pendingApprovals = stats.pending_requests;
  const activeDepartments = stats.department_stats?.total_employees || 0;
  const totalRequests = stats.total_requests;
  const approvedRequests = stats.approved_this_month;
  const approvalRate = totalRequests > 0 ? Math.round((approvedRequests / totalRequests) * 100) : 0;
  const fundedRequests = stats.funded_requests;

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
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-800">{error}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            icon={<Users size={24} />}
            label="Total Users"
            value={totalUsers}
            subtitle="Active users"
            iconColor="bg-blue-500"
          />
          <MetricCard
            icon={<IndianRupee size={24} />}
            label="System Spend"
            value={`₹${systemSpend.toLocaleString()}`}
            subtitle="This month"
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<AlertCircle size={24} />}
            label="Pending Approvals"
            value={pendingApprovals}
            subtitle="Across all departments"
            iconColor="bg-red-500"
          />
          <MetricCard
            icon={<Building2 size={24} />}
            label="Departments"
            value={activeDepartments}
            subtitle="Active departments"
            iconColor="bg-purple-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <Settings size={20} className="text-red-600" />
              <h2 className="text-lg font-semibold text-gray-900">System Management</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users size={20} className="text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">User Management</h3>
                    <p className="text-sm text-gray-600">Manage users and permissions</p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <FileText size={20} className="text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">Category Management</h3>
                    <p className="text-sm text-gray-600">Configure expense categories</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 size={20} className="text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-900">System Analytics</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Requests</span>
                <span className="font-bold text-gray-900">{totalRequests}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Approval Rate</span>
                <span className="font-bold text-green-600">{approvalRate}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Pending Requests</span>
                <span className="font-bold text-gray-900">{pendingApprovals}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Funded Requests</span>
                <span className="font-bold text-gray-900">{fundedRequests}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

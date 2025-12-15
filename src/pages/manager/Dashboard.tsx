import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { AlertCircle, IndianRupee, CheckCircle, Users, FileText, Clock, BarChart3 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { mockRequests } from '../../data/mockData';
import { Button } from '../../components/Button';
import { useState } from 'react';

export function ManagerDashboard() {
  const { user } = useAuth();
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const handleRefresh = () => {
    setLastUpdated(new Date());
  };

  const pendingApprovals = mockRequests.filter(
    r => r.status === 'pending' && r.approvers.some(a => a.role === 'Manager' && a.status === 'pending')
  );

  const teamSpend = mockRequests
    .filter(r => r.department === user?.department && r.status === 'approved')
    .reduce((sum, r) => sum + r.amount, 0);

  const approvedToday = mockRequests.filter(
    r => r.approvers.some(a => a.role === 'Manager' && a.status === 'approved' && a.date === new Date().toISOString().split('T')[0])
  ).length;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-yellow-600" />
            <span className="text-sm text-yellow-800">
              Dashboard data may be outdated. Last updated: {lastUpdated.toLocaleString()}
            </span>
          </div>
          <Button size="sm" variant="secondary" onClick={handleRefresh}>Refresh</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            icon={<AlertCircle size={24} />}
            label="Pending Approvals"
            value={pendingApprovals.length}
            subtitle="Awaiting your review"
            iconColor="bg-red-500"
          />
          <MetricCard
            icon={<IndianRupee size={24} />}
            label="Team Spend"
            value={`₹${teamSpend.toLocaleString()}`}
            subtitle="This month"
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<CheckCircle size={24} />}
            label="Approved Today"
            value={approvedToday}
            subtitle="Requests approved"
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<Users size={24} />}
            label="Department"
            value={user?.department || ''}
            subtitle="Managing"
            iconColor="bg-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <AlertCircle size={20} className="text-red-600" />
              <h2 className="text-lg font-semibold text-gray-900">Pending Reviews</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-red-50 rounded-lg border border-red-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <FileText size={20} className="text-red-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">Review Expense Requests</h3>
                    <p className="text-sm text-gray-600">{pendingApprovals.filter(r => r.type === 'expense').length} requests waiting for approval</p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                    <FileText size={20} className="text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">Review Pre-book Requests</h3>
                    <p className="text-sm text-gray-600">{pendingApprovals.filter(r => r.type === 'prebook').length} requests need review</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 size={20} className="text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900">Team Overview</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Requests</span>
                <span className="font-bold text-gray-900">{mockRequests.filter(r => r.department === user?.department).length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Approved This Month</span>
                <span className="font-bold text-green-600">{mockRequests.filter(r => r.department === user?.department && r.status === 'approved').length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Pending</span>
                <span className="font-bold text-red-600">{pendingApprovals.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Rejected</span>
                <span className="font-bold text-gray-600">{mockRequests.filter(r => r.department === user?.department && r.status === 'rejected').length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

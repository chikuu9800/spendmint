import { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { MetricCard } from '../../components/MetricCard';
import { Clock, CheckCircle, FileText, Users, Zap, Eye, FileCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/Button';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/Badge';
import { requestService } from '../../services/requestService';
import type { Request } from '../../types/api';

export function EmployeeDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const res = await requestService.getRequestsWithCategories({ user_id: Number(user?.id) });
        setRequests(res.data.requests || []);
      } catch (err) {
        setError('Failed to fetch requests');
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchRequests();
  }, [user?.id]);

  const userRequests = requests;
  const pendingCount = userRequests.filter(r => r.status === 'pending').length;
  const draftCount = userRequests.filter(r => r.status === 'draft').length;
  const approvedAmount = userRequests
    .filter(r => r.status === 'approved')
    .reduce((sum, r) => sum + parseFloat(r.total_amount || '0'), 0);

  const recentActivity = userRequests.slice(0, 3);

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
          <Button size="sm" variant="secondary">Refresh</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            icon={<Clock size={24} />}
            label="Pending Requests"
            value={pendingCount}
            subtitle="Awaiting approval"
            iconColor="bg-red-500"
          />
          <MetricCard
            icon={<CheckCircle size={24} />}
            label="Approved This Month"
            value={`₹${approvedAmount.toLocaleString()}`}
            subtitle="Total approved amount"
            iconColor="bg-green-500"
          />
          <MetricCard
            icon={<FileText size={24} />}
            label="Draft Requests"
            value={draftCount}
            subtitle="Ready to submit"
            iconColor="bg-gray-500"
          />
          <MetricCard
            icon={<Users size={24} />}
            label="Department"
            value={user?.department || ''}
            subtitle="Your department"
            iconColor="bg-blue-500"
          />
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Zap size={20} className="text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/my-requests')}
              className="flex items-start gap-4 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors text-left"
            >
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <FileCheck size={20} className="text-white" />
              </div>
              <div>
                <div className="font-medium text-gray-900 mb-1">Submit New Expense</div>
                <div className="text-sm text-gray-600">Create a new expense request</div>
              </div>
            </button>
            <button
              onClick={() => navigate('/my-requests')}
              className="flex items-start gap-4 p-4 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors text-left"
            >
              <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Eye size={20} className="text-white" />
              </div>
              <div>
                <div className="font-medium text-gray-900 mb-1">View My Requests</div>
                <div className="text-sm text-gray-600">Check status of your requests</div>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Zap size={20} className="text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="space-y-4">
            {recentActivity.map((request) => (
              <div key={request.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  request.status === 'pending' ? 'bg-yellow-100' :
                  request.status === 'approved' ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  <Clock size={20} className={
                    request.status === 'pending' ? 'text-yellow-600' :
                    request.status === 'approved' ? 'text-green-600' : 'text-gray-600'
                  } />
                </div>
                <div className="flex-1">
                <div className="font-medium text-gray-900">{request.subject}</div>
                <div className="text-sm text-gray-600">
                  expense for ₹{parseFloat(request.total_amount || '0').toLocaleString()} by {request.user?.name}
                </div>
                </div>
                <div className="text-right">
                  <Badge variant={request.status}>{request.status}</Badge>
                  <div className="text-xs text-gray-500 mt-1">{new Date(request.submitted_at || request.created_at).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}

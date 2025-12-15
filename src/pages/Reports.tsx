import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { Download, BarChart3, PieChart, AlertTriangle } from 'lucide-react';
import { Button } from '../components/Button';
import { Bar, Pie } from 'react-chartjs-2';
import { reportService } from '../services/reportService';
import type { SpendReport } from '../types/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

type ReportTab = 'category' | 'department' | 'person';

export function Reports() {
  const [activeTab, setActiveTab] = useState<ReportTab>('category');
  const [dateRange, setDateRange] = useState('this_month');
  const [department, setDepartment] = useState('all');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<SpendReport | null>(null);

  // Fetch report data
  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await reportService.getSpendReport({
          by: activeTab,
          date_from: dateRange === 'this_month' ? new Date().toISOString() : undefined,
          department: department === 'all' ? undefined : department,
        });

        if (response.success && response.data) {
          setReportData(response.data);
        } else {
          setError(response.error || 'Failed to fetch report data');
        }
      } catch (err: any) {
        setError(err.message || 'An error occurred while fetching report data');
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [activeTab, dateRange, department]);

  const getLabelForItem = (item: any) => {
    switch (activeTab) {
      case 'category':
        return item.category || '';
      case 'department':
        return item.department || '';
      case 'person':
        return item.name || '';
      default:
        return '';
    }
  };

  // Prepare chart data based on active tab
  const getChartData = () => {
    if (!reportData) return null;

    let data;
    switch (activeTab) {
      case 'category':
        data = reportData.category_spend || [];
        break;
      case 'department':
        data = reportData.department_spend || [];
        break;
      case 'person':
        data = reportData.person_spend || [];
        break;
    }

    const labels = data.map(item => getLabelForItem(item));
    const values = data.map(item => item.amount);
    const backgroundColors = [
      'rgba(59, 130, 246, 0.5)',
      'rgba(16, 185, 129, 0.5)',
      'rgba(249, 115, 22, 0.5)',
      'rgba(139, 92, 246, 0.5)',
      'rgba(236, 72, 153, 0.5)',
    ];

    return {
      labels,
      datasets: [{
        label: 'Amount (₹)',
        data: values,
        backgroundColor: backgroundColors,
        borderColor: backgroundColors.map(color => color.replace('0.5', '1')),
        borderWidth: 1
      }]
    };
  };

  const getPieChartData = () => {
    if (!reportData) return null;

    let data;
    switch (activeTab) {
      case 'category':
        data = reportData.category_spend || [];
        break;
      case 'department':
        data = reportData.department_spend || [];
        break;
      case 'person':
        data = reportData.person_spend || [];
        break;
    }

    const labels = data.map(item => getLabelForItem(item));
    const values = data.map(item => item.amount);
    const backgroundColors = [
      'rgba(59, 130, 246, 0.8)',
      'rgba(16, 185, 129, 0.8)',
      'rgba(249, 115, 22, 0.8)',
      'rgba(139, 92, 246, 0.8)',
      'rgba(236, 72, 153, 0.8)',
      'rgba(245, 158, 11, 0.8)',
      'rgba(99, 102, 241, 0.8)',
      'rgba(14, 165, 233, 0.8)',
      'rgba(168, 85, 247, 0.8)',
      'rgba(239, 68, 68, 0.8)',
    ];

    return {
      labels,
      datasets: [{
        data: values,
        backgroundColor: backgroundColors.slice(0, values.length),
        borderColor: backgroundColors.map(color => color.replace('0.8', '1')),
        borderWidth: 1,
        hoverOffset: 4
      }]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          boxWidth: 12,
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `₹${value.toLocaleString()} (${percentage}%)`;
          }
        }
      }
    },
  };

  // Get table data based on active tab
  const getTableData = () => {
    if (!reportData) return [];

    switch (activeTab) {
      case 'category':
        return reportData.category_spend || [];
      case 'department':
        return reportData.department_spend || [];
      case 'person':
        return reportData.person_spend || [];
    }
  };

  const chartData = getChartData();
  const pieData = getPieChartData();
  const tableData = getTableData();

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <Button variant="primary" icon={<Download size={18} />}>Export Excel</Button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <select 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
              >
                <option value="this_month">This Month</option>
                <option value="last_month">Last Month</option>
                <option value="this_quarter">This Quarter</option>
                <option value="this_year">This Year</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <select 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                <option value="all">All Departments</option>
                <option value="IT">IT</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="Travel">Travel</option>
                <option value="Equipment">Equipment</option>
                <option value="Meals">Meals</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-red-600" size={20} />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex gap-4">
            <button 
              onClick={() => setActiveTab('category')} 
              className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                activeTab === 'category' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600'
              }`}
            >
              Category-wise
            </button>
            <button 
              onClick={() => setActiveTab('department')} 
              className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                activeTab === 'department' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600'
              }`}
            >
              Department-wise
            </button>
            <button 
              onClick={() => setActiveTab('person')} 
              className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                activeTab === 'person' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600'
              }`}
            >
              Person-wise
            </button>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={20} className="text-blue-600" />
              <h3 className="font-semibold text-gray-900">
                {activeTab === 'category' && 'Category-wise Spend'}
                {activeTab === 'department' && 'Department-wise Spend'}
                {activeTab === 'person' && 'Person-wise Spend'}
              </h3>
            </div>
            <div className="h-64">
              {loading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                </div>
              ) : chartData ? (
                <Bar data={chartData} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <div className="text-center">
                    <BarChart3 size={48} className="mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600">No data available for this period</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <PieChart size={20} className="text-purple-600" />
              <h3 className="font-semibold text-gray-900">Breakdown</h3>
            </div>
            <div className="h-64">
              {loading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600" />
                </div>
              ) : pieData ? (
                <Pie data={pieData} options={pieChartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <div className="text-center">
                    <PieChart size={48} className="mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600">No data available for this period</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Report Table */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Detailed Report</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    {activeTab === 'category' && 'Category'}
                    {activeTab === 'department' && 'Department'}
                    {activeTab === 'person' && 'User'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Requests</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Percentage</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tableData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-900 font-medium">
                      {activeTab === 'category' ? item.category :
                       activeTab === 'department' ? item.department :
                       item.name}
                    </td>
                    <td className="px-6 py-4 text-gray-900">₹{item.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-gray-600">{item.count}</td>
                    <td className="px-6 py-4 text-gray-600">{item.percentage.toFixed(1)}%</td>
                    <td className="px-6 py-4">
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
                {!loading && tableData.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No data available for this period
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}

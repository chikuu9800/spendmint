import { apiService } from './apiService';
import type { ApiResponse } from './apiService';
import type {
  DashboardStats,
  QuickStats,
  SpendingReport,
  Request,
  SpendingReportFilters,
  DetailedRequestsFilters,
} from '../types/api';

class DashboardService {
  /**
   * Get comprehensive dashboard statistics
   */
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    return apiService.get<DashboardStats>('/dashboard/stats');
  }

  /**
   * Get simplified statistics for dashboard cards
   */
  async getQuickStats(): Promise<ApiResponse<QuickStats>> {
    return apiService.get<QuickStats>('/dashboard/stats');
  }

  /**
   * Get spending reports grouped by category, person, or department
   * (Manager/Accounts/Admin only)
   */
  async getSpendingReport(
    filters: SpendingReportFilters
  ): Promise<ApiResponse<SpendingReport[]>> {
    return apiService.get<SpendingReport[]>('/reports/spend', filters);
  }

  /**
   * Get detailed funded requests with filters
   * (Manager/Accounts/Admin only)
   */
  async getDetailedRequests(
    filters?: DetailedRequestsFilters
  ): Promise<ApiResponse<Request[]>> {
    return apiService.get<Request[]>('/reports/detailed-requests', filters);
  }

  /**
   * Export report data
   * (Manager/Accounts/Admin only)
   * Note: Currently returns JSON, Excel export to be implemented
   */
  async exportReport(filters: SpendingReportFilters & { format?: 'xlsx' | 'csv' }) {
    return apiService.get<any>('/reports/export', filters);
  }
}

export const dashboardService = new DashboardService();
import { apiService } from './apiService';
import type { SpendReport, SpendingReportFilters } from '../types/api';

class ReportService {
  async getSpendReport(filters?: SpendingReportFilters) {
    try {
      const response = await apiService.get<SpendReport>('/reports/spend', filters);
      return response;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to fetch report data'
      };
    }
  }
}

export const reportService = new ReportService();
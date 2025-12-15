import { apiService } from './apiService';
import type { ApiResponse, PaginatedApiResponse } from './apiService';
import type {  Request,  CreateRequestData, UpdateRequestData, ApproveRequestData, RequestFilters,} from '../types/api';

class RequestService {
  /**
   * Get all requests with optional filters
   */
  async getRequests(filters?: RequestFilters): Promise<PaginatedApiResponse<Request>> {
    const response = await apiService.get<any>('/requests', filters);
    
    // Handle both paginated and non-paginated responses
    if (response.data && Array.isArray(response.data)) {
      return {
        success: response.success,
        data: response.data,
        pagination: response.pagination || {
          current_page: 1,
          last_page: 1,
          per_page: response.data.length,
          total: response.data.length,
          from: 1,
          to: response.data.length,
        },
      };
    }
    
    return response as PaginatedApiResponse<Request>;
  }

  /**
   * Get a single request by ID
   */
  async getRequest(id: number): Promise<ApiResponse<Request>> {
    return apiService.get<Request>(`/requests/${id}`);
  }

  /**
   * Create a new request with optional file attachments
   */
  async createRequest(
    data: CreateRequestData,
    attachments?: File[]
  ): Promise<ApiResponse<Request>> {
    if (attachments && attachments.length > 0) {
      // Use multipart/form-data for file uploads
      const formData = new FormData();
      formData.append('data', JSON.stringify(data));
      
      attachments.forEach((file, index) => {
        formData.append(`attachments[${index}]`, file);
      });

      return apiService.post<Request>('/requests', formData, true);
    } else {
      // Use regular JSON for requests without files
      return apiService.post<Request>('/requests', data);
    }
  }

  /**
   * Update an existing draft request
   */
  async updateRequest(
    id: number,
    data: UpdateRequestData
  ): Promise<ApiResponse<Request>> {
    return apiService.put<Request>(`/requests/${id}`, data);
  }

  /**
   * Delete a draft request
   */
  async deleteRequest(id: number): Promise<ApiResponse<null>> {
    return apiService.delete<null>(`/requests/${id}`);
  }

  /**
   * Submit a draft request for approval
   */
  async submitRequest(id: number): Promise<ApiResponse<Request>> {
    return apiService.post<Request>(`/requests/${id}/submit`);
  }

  /**
   * Approve, reject, or send back a request
   */
  async approveRequest(
    id: number, 
    action: 'approve' | 'reject' | 'send_back', 
    comment?: string
  ): Promise<ApiResponse<Request>> {
    // Create the exact payload structure the backend expects
    const payload = {
      action: action ||'approve',
      comment: comment || ''
    };
    
    console.log('=== APPROVE REQUEST PAYLOAD ===');
    console.log('Request ID:', id);
    console.log('Action:', action);
    console.log('Comment:', comment);
    console.log('Final payload:', payload);
    
    return apiService.post<Request>(`/requests/${id}/approve`, payload);
  }
  async rejectRequest(
    id: number,
    comment?: string
  ): Promise<ApiResponse<Request>> {
    const payload = {
      action: 'reject',
      comment: comment || ''
    };
  
    console.log('=== REJECT REQUEST PAYLOAD ===');
    console.log('Request ID:', id);
    console.log('Action: reject');
    console.log('Comment:', comment);
    console.log('Final payload:', payload);
  
    return apiService.post<Request>(`/requests/${id}/approve`, payload);
  }
  async sendBackRequest(
    id: number,
    comment?: string
  ): Promise<ApiResponse<Request>> {
    const payload = {
      action: 'send_back',
      comment: comment || ''
    };
  
    console.log('=== SEND BACK REQUEST PAYLOAD ===');
    console.log('Request ID:', id);
    console.log('Action: send_back');
    console.log('Comment:', comment);
    console.log('Final payload:', payload);
  
    return apiService.post<Request>(`/requests/${id}/approve`, payload);
  }
  
  /**
   * Fund an approved request (Accounts/Admin only)
   */
  async fundRequest(id: number): Promise<ApiResponse<Request>> {
    return apiService.post<Request>(`/requests/${id}/fund`);
  }

  /**
   * Get requests with categories in a single call (optimized endpoint)
   */
  async getRequestsWithCategories(params: { user_id: number }): Promise<ApiResponse<{ requests: Request[]; categories: any[] }>> {
    return apiService.get<{ requests: Request[]; categories: any[] }>(
      '/requests-with-categories',
      params
    );
  }

  /**
   * Check and clean orphaned approvers (Admin only)
   */
  async checkOrphanedApprovers(): Promise<ApiResponse<{ cleaned_count: number }>> {
    return apiService.post<{ cleaned_count: number }>(
      '/requests/check-orphaned-approvers'
    );
  }
}

export const requestService = new RequestService();
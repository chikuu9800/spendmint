import { apiService } from './apiService';
import type { ApiResponse, PaginatedApiResponse } from './apiService';
import type { Notification, NotificationFilters } from '../types/api';

class NotificationService {
  /**
   * Get paginated user notifications
   */
  async getNotifications(
    filters?: NotificationFilters
  ): Promise<PaginatedApiResponse<Notification>> {
    const response = await apiService.get<any>('/notifications', filters);
    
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
    
    return response as PaginatedApiResponse<Notification>;
  }

  /**
   * Mark a single notification as read
   */
  async markAsRead(id: number): Promise<ApiResponse<Notification>> {
    return apiService.put<Notification>(`/notifications/${id}/read`);
  }

  /**
   * Mark all user notifications as read
   */
  async markAllAsRead(): Promise<ApiResponse<null>> {
    return apiService.post<null>('/notifications/read-all');
  }

  /**
   * Get count of unread notifications
   */
  async getUnreadCount(): Promise<number> {
    try {
      const response = await this.getNotifications({ per_page: 1 });
      if (response.success && response.data) {
        // Count unread from all notifications
        const allNotifications = await this.getNotifications({ per_page: 100 });
        return allNotifications.data.filter(n => !n.read_at).length;
      }
      return 0;
    } catch (error) {
      console.error('Failed to get unread count:', error);
      return 0;
    }
  }
}

export const notificationService = new NotificationService();
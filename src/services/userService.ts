import { apiService } from './apiService';
import type { ApiResponse, PaginatedApiResponse } from './apiService';
import type {
  User,
  CreateUserRequest,
  UpdateUserRequest,
  UserFilters,
} from '../types/api';

class UserService {
  /**
   * Get all users with optional filters (Admin only)
   */
  async getUsers(filters?: UserFilters): Promise<PaginatedApiResponse<User>> {
    const response = await apiService.get<any>('/users', filters);
    
    // Handle the nested structure from API: { users: [...], pagination: {...} }
    if (response.data && response.data.users) {
      return {
        success: response.success,
        data: response.data.users,
        pagination: response.data.pagination,
        message: response.message,
      };
    }
    
    return response as PaginatedApiResponse<User>;
  }

  /**
   * Get a single user by ID
   */
  async getUser(id: number): Promise<ApiResponse<User>> {
    return apiService.get<User>(`/users/${id}`);
  }

  /**
   * Create a new user (Admin only)
   */
  async createUser(data: CreateUserRequest): Promise<ApiResponse<User>> {
    return apiService.post<User>('/users', data);
  }

  /**
   * Update an existing user (Admin only)
   */
  async updateUser(id: number, data: UpdateUserRequest): Promise<ApiResponse<User>> {
    return apiService.put<User>(`/users/${id}`, data);
  }

  /**
   * Delete a user (Admin only)
   */
  async deleteUser(id: number): Promise<ApiResponse<null>> {
    return apiService.delete<null>(`/users/${id}`);
  }

  /**
   * Get list of users who can approve requests (Manager, Accounts, Admin)
   */
  async getApprovers(): Promise<ApiResponse<User[]>> {
    return apiService.get<User[]>('/users/approvers');
  }
}

export const userService = new UserService();
import { apiService } from './apiService';
import type { ApiResponse } from './apiService';
import type {
  Department,
  User,
  CreateDepartmentRequest,
  UpdateDepartmentRequest,
} from '../types/api';

class DepartmentService {
  /**
   * Get all departments with statistics
   */
  async getDepartments(): Promise<ApiResponse<Department[]>> {
    return apiService.get<Department[]>('/departments');
  }

  /**
   * Get all departments list (for dropdowns)
   */
  async getDepartmentsList(): Promise<ApiResponse<Department[]>> {
    return apiService.get<Department[]>('/departments');
  }

  /**
   * Get a single department by ID
   */
  async getDepartment(id: number): Promise<ApiResponse<Department>> {
    return apiService.get<Department>(`/departments/${id}`);
  }

  /**
   * Create a new department (Admin only)
   */
  async createDepartment(data: CreateDepartmentRequest): Promise<ApiResponse<Department>> {
    return apiService.post<Department>('/departments', data);
  }

  /**
   * Update an existing department (Admin only)
   */
  async updateDepartment(
    id: number,
    data: UpdateDepartmentRequest
  ): Promise<ApiResponse<Department>> {
    return apiService.put<Department>(`/departments/${id}`, data);
  }

  /**
   * Delete a department (Admin only)
   * Cannot delete if department has users
   */
  async deleteDepartment(id: number): Promise<ApiResponse<null>> {
    return apiService.delete<null>(`/departments/${id}`);
  }

  /**
   * Get all users with Approver role for department manager selection
   */
  async getManagers(): Promise<ApiResponse<User[]>> {
    return apiService.get<User[]>('/departments/managers');
  }
}

export const departmentService = new DepartmentService();
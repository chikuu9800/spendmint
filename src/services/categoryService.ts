import { apiService } from './apiService';
import type { ApiResponse } from './apiService';
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '../types/api';

class CategoryService {
  /**
   * Get all categories
   */
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return apiService.get<Category[]>('/categories');
  }

  /**
   * Get a single category by ID
   */
  async getCategory(id: number): Promise<ApiResponse<Category>> {
    return apiService.get<Category>(`/categories/${id}`);
  }

  /**
   * Create a new category (Admin only)
   */
  async createCategory(data: CreateCategoryRequest): Promise<ApiResponse<Category>> {
    return apiService.post<Category>('/categories', data);
  }

  /**
   * Update an existing category (Admin only)
   */
  async updateCategory(
    id: number,
    data: UpdateCategoryRequest
  ): Promise<ApiResponse<Category>> {
    return apiService.put<Category>(`/categories/${id}`, data);
  }

  /**
   * Delete a category (Admin only)
   * Cannot delete if category is used in requests
   */
  async deleteCategory(id: number): Promise<ApiResponse<null>> {
    return apiService.delete<null>(`/categories/${id}`);
  }
}

export const categoryService = new CategoryService();
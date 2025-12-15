import { apiService } from './apiService';
import type { ApiResponse } from './apiService';

class UploadService {
  /**
   * Upload receipt or document files
   * @param files - Array of files to upload
   * @param onProgress - Optional callback for upload progress (0-100)
   */
  async uploadFiles(
    files: File[],
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<{ urls: string[] }>> {
    return apiService.uploadFiles('/uploads', files, undefined, onProgress);
  }

  /**
   * Download a file securely
   * User must own the file or be admin
   * @param path - File path to download
   */
  async downloadFile(path: string): Promise<Blob> {
    // Use axios from apiService's instance
    const axios = (apiService as any).axiosInstance;
    
    const response = await axios.get('/uploads/download', {
      params: { path },
      responseType: 'blob',
      headers: {
        'Accept': 'application/octet-stream',
      },
    });

    return response.data;
  }

  /**
   * Get full URL for a file path
   * @param path - Relative file path from storage
   */
  getFileUrl(path: string): string {
    const axios = (apiService as any).axiosInstance;
    const baseURL = axios.defaults.baseURL;
    // Assuming files are served from storage directory
    return `${baseURL.replace('/api', '')}/storage/${path}`;
  }

  /**
   * Validate file before upload
   * @param file - File to validate
   * @param maxSizeMB - Maximum file size in MB (default: 2MB as per API docs)
   * @param allowedTypes - Allowed MIME types
   */
  validateFile(
    file: File,
    maxSizeMB = 2,
    allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
  ): { valid: boolean; error?: string } {
    // Check file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return {
        valid: false,
        error: `File size must be less than ${maxSizeMB}MB`,
      };
    }

    // Check file type
    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `File type must be one of: ${allowedTypes.join(', ')}`,
      };
    }

    return { valid: true };
  }

  /**
   * Validate multiple files
   */
  validateFiles(
    files: File[],
    maxSizeMB = 2,
    allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
  ): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    files.forEach((file, index) => {
      const result = this.validateFile(file, maxSizeMB, allowedTypes);
      if (!result.valid && result.error) {
        errors.push(`File ${index + 1} (${file.name}): ${result.error}`);
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

export const uploadService = new UploadService();
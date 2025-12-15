// import axios, { AxiosInstance, AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

// interface ApiResponse<T> {
//   success: boolean;
//   data: T;
//   message?: string;
//   errors?: Record<string, string[]>;
// }

// interface PaginatedApiResponse<T> {
//   success: boolean;
//   data: T[];
//   pagination: {
//     current_page: number;
//     last_page: number;
//     per_page: number;
//     total: number;
//     from: number;
//     to: number;
//   };
//   message?: string;
// }

// class ApiService {
//   private axiosInstance: AxiosInstance;
//   private token: string | null = null;

//   constructor() {
//     // Default to localhost Laravel backend - can be configured via environment variable
//     const baseURL = import.meta.env.VITE_API_BASE_URL || 'https://expenses.prepstripe.com/api';
//     // const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

//     // Initialize token from localStorage
//     this.token = localStorage.getItem('spendmint_token');

//     // Create axios instance
//     this.axiosInstance = axios.create({
//       baseURL,
//       headers: {
//         'Content-Type': 'application/json',
//         'Accept': 'application/json',
//       },
//       timeout: 30000, // 30 seconds timeout
//     });

//     // Setup request interceptor to add token
//     this.axiosInstance.interceptors.request.use(
//       (config: InternalAxiosRequestConfig) => {
//         if (this.token && config.headers) {
//           config.headers.Authorization = `Bearer ${this.token}`;
//         }
//         return config;
//       },
//       (error) => {
//         return Promise.reject(error);
//       }
//     );

//     // Setup response interceptor for error handling
//     this.axiosInstance.interceptors.response.use(
//       (response) => response,
//       (error: AxiosError<any>) => {
//         return this.handleError(error);
//       }
//     );
//   }

//   private handleError(error: AxiosError<any>): Promise<never> {
//     if (error.response) {
//       // Server responded with error status
//       const { status, data } = error.response;
      
//       switch (status) {
//         case 401:
//           this.clearToken();
//           throw new Error('Authentication required. Please log in again.');
//         case 403:
//           throw new Error(data?.message || 'You do not have permission to perform this action.');
//         case 404:
//           throw new Error(data?.message || 'The requested resource was not found.');
//         case 422:
//           // Validation errors
//           const validationMessage = data?.message || 'Validation failed.';
//           const validationErrors = data?.errors;
//           const error = new Error(validationMessage) as any;
//           error.errors = validationErrors;
//           throw error;
//         case 500:
//           throw new Error(data?.message || 'Server error. Please try again later.');
//         default:
//           throw new Error(data?.message || `Request failed with status ${status}`);
//       }
//     } else if (error.request) {
//       // Request made but no response received
//       throw new Error('Network error. Please check your connection.');
//     } else {
//       // Error in request setup
//       throw new Error(error.message || 'An unexpected error occurred.');
//     }
//   }

//   setToken(token: string): void {
//     this.token = token;
//     localStorage.setItem('spendmint_token', token);
//     // Update axios instance header
//     this.axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
//   }

//   clearToken(): void {
//     this.token = null;
//     localStorage.removeItem('spendmint_token');
//     // Remove axios instance header
//     delete this.axiosInstance.defaults.headers.common['Authorization'];
//   }

//   getToken(): string | null {
//     return this.token;
//   }

//   async get<T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
//     const response = await this.axiosInstance.get<ApiResponse<T>>(endpoint, { params });
//     return response.data;
//   }

//   async post<T>(
//     endpoint: string, 
//     data?: any, 
//     isFormData = false
//   ): Promise<ApiResponse<T>> {
//     const config: AxiosRequestConfig = {};
    
//     if (isFormData) {
//       // Let Axios handle FormData content-type automatically
//       config.headers = {
//         'Content-Type': 'multipart/form-data',
//       };
//     }

//     const response = await this.axiosInstance.post<ApiResponse<T>>(endpoint, data, config);
//     return response.data;
//   }

//   async put<T>(
//     endpoint: string, 
//     data?: any, 
//     isFormData = false
//   ): Promise<ApiResponse<T>> {
//     const config: AxiosRequestConfig = {};
    
//     if (isFormData) {
//       config.headers = {
//         'Content-Type': 'multipart/form-data',
//       };
//     }

//     const response = await this.axiosInstance.put<ApiResponse<T>>(endpoint, data, config);
//     return response.data;
//   }

//   async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
//     const response = await this.axiosInstance.delete<ApiResponse<T>>(endpoint);
//     return response.data;
//   }

//   // Specialized method for paginated endpoints
//   async getPaginated<T>(
//     endpoint: string, 
//     params?: Record<string, any>
//   ): Promise<PaginatedApiResponse<T>> {
//     const response = await this.axiosInstance.get<PaginatedApiResponse<T>>(endpoint, { params });
//     return response.data;
//   }

//   // Method for file uploads with progress tracking
//   async uploadFiles(
//     endpoint: string,
//     files: File[],
//     additionalData?: Record<string, any>,
//     onProgress?: (progress: number) => void
//   ): Promise<ApiResponse<{ urls: string[] }>> {
//     const formData = new FormData();
    
//     // Add files
//     files.forEach((file, index) => {
//       formData.append(`files[${index}]`, file);
//     });

//     // Add additional data if provided
//     if (additionalData) {
//       Object.entries(additionalData).forEach(([key, value]) => {
//         if (typeof value === 'object') {
//           formData.append(key, JSON.stringify(value));
//         } else {
//           formData.append(key, value.toString());
//         }
//       });
//     }

//     const response = await this.axiosInstance.post<ApiResponse<{ urls: string[] }>>(
//       endpoint,
//       formData,
//       {
//         headers: {
//           'Content-Type': 'multipart/form-data',
//         },
//         onUploadProgress: (progressEvent) => {
//           if (progressEvent.total && onProgress) {
//             const progress = (progressEvent.loaded / progressEvent.total) * 100;
//             onProgress(progress);
//           }
//         },
//       }
//     );

//     return response.data;
//   }
// }

// // Create and export a singleton instance
// export const apiService = new ApiService();

// // Export types for use in other files
// export type { ApiResponse, PaginatedApiResponse };


import axios, { AxiosInstance, AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

interface PaginatedApiResponse<T> {
  success: boolean;
  data?: T[];
  pagination?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
  };
  message?: string;
}

class ApiService {
  private axiosInstance: AxiosInstance;
  private token: string | null = null;

  constructor() {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'https://spendmint.prepstripe.com/api';

    this.token = localStorage.getItem('spendmint_token');

    this.axiosInstance = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      timeout: 30000,
    });

    this.axiosInstance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        console.log('=== API REQUEST ===');
        console.log('URL:', config.url);
        console.log('Method:', config.method?.toUpperCase());
        console.log('Headers:', config.headers);
        console.log('Data:', config.data);
        
        if (this.token && config.headers) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    this.axiosInstance.interceptors.response.use(
      (response) => {
        console.log('=== API RESPONSE ===');
        console.log('URL:', response.config.url);
        console.log('Status:', response.status);
        console.log('Data:', response.data);
        return response;
      },
      (error: AxiosError<any>) => {
        return this.handleError(error);
      }
    );
  }

  private handleError(error: AxiosError<any>): Promise<never> {
    console.log('=== API ERROR ===');
    console.log('Error:', error);
    console.log('Error Response:', error.response?.data);
    console.log('Error Status:', error.response?.status);
    
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          this.clearToken();
          throw new Error('Authentication required. Please log in again.');
        case 403:
          throw new Error(data?.message || 'You do not have permission to perform this action.');
        case 404:
          throw new Error(data?.message || 'The requested resource was not found.');
        case 422:
          // Validation errors
          const validationMessage = data?.message || 'Validation failed.';
          const validationErrors = data?.errors;
          const error = new Error(validationMessage) as any;
          error.errors = validationErrors;
          error.responseData = data;
          throw error;
        case 500:
          throw new Error(data?.message || 'Server error. Please try again later.');
        default:
          throw new Error(data?.message || `Request failed with status ${status}`);
      }
    } else if (error.request) {
      throw new Error('Network error. Please check your connection.');
    } else {
      throw new Error(error.message || 'An unexpected error occurred.');
    }
  }

  setToken(token: string): void {
    this.token = token;
    localStorage.setItem('spendmint_token', token);
    this.axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  clearToken(): void {
    this.token = null;
    localStorage.removeItem('spendmint_token');
    delete this.axiosInstance.defaults.headers.common['Authorization'];
  }

  getToken(): string | null {
    return this.token;
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.get<any>(endpoint, { params });
    return this.normalizeResponse<T>(response.data);
  }

  async post<T>(
    endpoint: string, 
    data?: any, 
    isFormData = false
  ): Promise<ApiResponse<T>> {
    const config: AxiosRequestConfig = {};
    
    if (isFormData) {
      config.headers = {
        'Content-Type': 'multipart/form-data',
      };
    }

    console.log('=== API POST DETAILS ===');
    console.log('Endpoint:', endpoint);
    console.log('Data being sent:', data);
    console.log('Is FormData:', isFormData);

    const response = await this.axiosInstance.post<any>(endpoint, data, config);
    return this.normalizeResponse<T>(response.data);
  }

  async put<T>(
    endpoint: string, 
    data?: any, 
    isFormData = false
  ): Promise<ApiResponse<T>> {
    const config: AxiosRequestConfig = {};
    
    if (isFormData) {
      config.headers = {
        'Content-Type': 'multipart/form-data',
      };
    }

    const response = await this.axiosInstance.put<any>(endpoint, data, config);
    return this.normalizeResponse<T>(response.data);
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.delete<any>(endpoint);
    return this.normalizeResponse<T>(response.data);
  }

  async getPaginated<T>(
    endpoint: string, 
    params?: Record<string, any>
  ): Promise<PaginatedApiResponse<T>> {
    const response = await this.axiosInstance.get<any>(endpoint, { params });
    return this.normalizePaginatedResponse<T>(response.data);
  }

  // Normalize different response formats to our standard format
  private normalizeResponse<T>(data: any): ApiResponse<T> {
    console.log('=== NORMALIZING RESPONSE ===');
    console.log('Raw response data:', data);
    
    // If data already matches our ApiResponse format
    if (typeof data === 'object' && data !== null) {
      if ('success' in data) {
        console.log('Response already in correct format');
        return data as ApiResponse<T>;
      }
      
      // If data has common Laravel response structure
      if ('data' in data) {
        console.log('Response has Laravel structure');
        return {
          success: true,
          data: data.data,
          message: data.message
        };
      }
      
      // If it's a direct success response (like from approve)
      if ('message' in data && !('error' in data)) {
        console.log('Response is direct success');
        return {
          success: true,
          data: data as T,
          message: data.message
        };
      }
    }
    
    // Default: wrap the data
    console.log('Wrapping response data');
    return {
      success: true,
      data: data as T
    };
  }

  private normalizePaginatedResponse<T>(data: any): PaginatedApiResponse<T> {
    console.log('=== NORMALIZING PAGINATED RESPONSE ===');
    console.log('Raw paginated data:', data);
    
    if (typeof data === 'object' && data !== null) {
      // If it's already in our paginated format
      if ('success' in data && 'pagination' in data) {
        return data as PaginatedApiResponse<T>;
      }
      
      // If it's Laravel paginated response
      if ('data' in data && 'current_page' in data) {
        return {
          success: true,
          data: data.data,
          pagination: {
            current_page: data.current_page,
            last_page: data.last_page,
            per_page: data.per_page,
            total: data.total,
            from: data.from,
            to: data.to
          }
        };
      }
      
      // If it's an array, treat as unpaginated data
      if (Array.isArray(data)) {
        return {
          success: true,
          data: data as T[],
          pagination: {
            current_page: 1,
            last_page: 1,
            per_page: data.length,
            total: data.length,
            from: 1,
            to: data.length
          }
        };
      }
    }
    
    // Default fallback
    return {
      success: true,
      data: [] as T[],
      pagination: {
        current_page: 1,
        last_page: 1,
        per_page: 0,
        total: 0,
        from: 0,
        to: 0
      }
    };
  }

  async uploadFiles(
    endpoint: string,
    files: File[],
    additionalData?: Record<string, any>,
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<{ urls: string[] }>> {
    const formData = new FormData();
    
    files.forEach((file, index) => {
      formData.append(`files[${index}]`, file);
    });

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value.toString());
        }
      });
    }

    const response = await this.axiosInstance.post<any>(
      endpoint,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total && onProgress) {
            const progress = (progressEvent.loaded / progressEvent.total) * 100;
            onProgress(progress);
          }
        },
      }
    );

    return this.normalizeResponse<{ urls: string[] }>(response.data);
  }
}

export const apiService = new ApiService();
export type { ApiResponse, PaginatedApiResponse };

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { apiService } from '../services/apiService';
import type { User as ApiUser, LoginRequest } from '../types/api';

export type UserRole = 'employee' | 'manager' | 'accounts' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Convert backend API user to frontend user format
function convertApiUserToUser(apiUser: ApiUser): User {
  return {
    id: apiUser.id.toString(),
    name: apiUser.name,
    email: apiUser.email,
    role: apiUser.role.toLowerCase() as UserRole,
    department: apiUser.department,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('spendmint_user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize user from stored token on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const token = apiService.getToken();
      if (token) {
        try {
          // Verify token and get current user
          const response = await apiService.get<ApiUser>('/auth/user');
          if (response.success && response.data) {
            const convertedUser = convertApiUserToUser(response.data);
            setUser(convertedUser);
            localStorage.setItem('spendmint_user', JSON.stringify(convertedUser));
          }
        } catch (error) {
          console.error('Failed to verify token:', error);
          // Clear invalid token
          apiService.clearToken();
          localStorage.removeItem('spendmint_user');
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const loginData: LoginRequest = { email, password };
      const response = await apiService.post<{ user: ApiUser; token: string }>(
        '/auth/login',
        loginData
      );

      if (response.success && response.data) {
        const { user: apiUser, token } = response.data;
        
        // Store token
        apiService.setToken(token);
        
        // Convert and store user
        const convertedUser = convertApiUserToUser(apiUser);
        setUser(convertedUser);
        localStorage.setItem('spendmint_user', JSON.stringify(convertedUser));
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      // Call backend logout endpoint
      await apiService.post('/auth/logout');
    } catch (error) {
      console.error('Logout API call failed:', error);
      // Continue with local logout even if API call fails
    } finally {
      // Clear local state and storage
      setUser(null);
      apiService.clearToken();
      localStorage.removeItem('spendmint_user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

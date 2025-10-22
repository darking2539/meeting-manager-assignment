import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';
import { User, LoginRequest, LoginResponse } from '../types/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  guestLogin: () => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!(token && user);
  const isGuest = !!(user && (user.role === 'guest' || user.id === 'guest'));

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      console.log('AuthContext: Initializing authentication...');
      const storedToken = localStorage.getItem('authToken');
      const storedUser = localStorage.getItem('user');
      
      console.log('AuthContext: Stored token exists:', !!storedToken);
      console.log('AuthContext: Stored user exists:', !!storedUser);

      if (storedToken && storedUser) {
        try {
          // First restore the stored state immediately
          const parsedUser = JSON.parse(storedUser);
          console.log('AuthContext: Restoring user from storage:', parsedUser);
          setToken(storedToken);
          setUser(parsedUser);
          
          // Background validation - don't clear auth state if this fails
          // (could be network issues, server down, etc.)
          setTimeout(async () => {
            try {
              console.log('AuthContext: Validating token with API...');
              const userResponse = await apiService.getCurrentUser();
              console.log('AuthContext: Token validation successful, updating user data');
              setUser(userResponse.user);
              localStorage.setItem('user', JSON.stringify(userResponse.user));
            } catch (error) {
              console.warn('AuthContext: Token validation failed (background check):', error);
              // Only clear auth if it's definitely a 401 unauthorized error
              if (error && typeof error === 'object' && 'response' in error) {
                const axiosError = error as any;
                if (axiosError.response?.status === 401) {
                  console.log('AuthContext: 401 error detected, clearing auth state');
                  localStorage.removeItem('authToken');
                  localStorage.removeItem('user');
                  setToken(null);
                  setUser(null);
                }
              }
            }
          }, 100);
          
        } catch (error) {
          // If parsing stored user fails, clear stored data
          console.error('AuthContext: Failed to parse stored user data:', error);
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
        }
      } else {
        console.log('AuthContext: No stored token or user found');
      }
      console.log('AuthContext: Initialization complete, setting loading to false');
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginRequest): Promise<void> => {
    try {
      setIsLoading(true);
      const response: LoginResponse = await apiService.login(credentials);
      
      // Store token and user data
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      setToken(response.token);
      setUser(response.user);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const guestLogin = async (): Promise<void> => {
    try {
      setIsLoading(true);
      const response: LoginResponse = await apiService.guestLogin();
      
      // Store token and user data
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      setToken(response.token);
      setUser(response.user);
    } catch (error) {
      console.error('Guest login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    // Call logout endpoint (fire and forget)
    apiService.logout().catch(console.error);
    
    // Clear local state and storage
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async (): Promise<void> => {
    try {
      if (!token) return;
      
      const userResponse = await apiService.getCurrentUser();
      setUser(userResponse.user);
      localStorage.setItem('user', JSON.stringify(userResponse.user));
    } catch (error) {
      console.error('Failed to refresh user:', error);
      // If refresh fails, logout user
      logout();
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated,
    isGuest,
    isLoading,
    login,
    guestLogin,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
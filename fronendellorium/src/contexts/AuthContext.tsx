import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  companyName?: string;
  role: string;
  isVerified: boolean;
  lastLogin?: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  updateProfile: (userData: Partial<User>) => Promise<void>;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = 'http://localhost:5001/api';

// Configure axios defaults
axios.defaults.baseURL = API_BASE_URL;

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  // Set up axios interceptor for authentication
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 && token) {
          // Token expired or invalid
          logout();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [token]);

  // Load user data from localStorage on app start
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const savedToken = localStorage.getItem('ellorium_token');
        const savedUser = localStorage.getItem('ellorium_user');

        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));

          // Verify token is still valid
          try {
            const response = await axios.get('/auth/profile', {
              headers: { Authorization: `Bearer ${savedToken}` }
            });
            
            if (response.data.success) {
              setUser(response.data.data);
            } else {
              // Token invalid, clear storage
              localStorage.removeItem('ellorium_token');
              localStorage.removeItem('ellorium_user');
              localStorage.removeItem('ellorium_refresh_token');
            }
          } catch (error) {
            // Token invalid, clear storage
            localStorage.removeItem('ellorium_token');
            localStorage.removeItem('ellorium_user');
            localStorage.removeItem('ellorium_refresh_token');
            setToken(null);
            setUser(null);
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await axios.post('/auth/login', { email, password });

      if (response.data.success) {
        const { user: userData, token: userToken, refreshToken } = response.data.data;
        
        setUser(userData);
        setToken(userToken);

        // Save to localStorage
        localStorage.setItem('ellorium_token', userToken);
        localStorage.setItem('ellorium_user', JSON.stringify(userData));
        localStorage.setItem('ellorium_refresh_token', refreshToken);
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterData): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await axios.post('/auth/register', userData);

      if (response.data.success) {
        const { user: newUser, token: userToken, refreshToken } = response.data.data;
        
        setUser(newUser);
        setToken(userToken);

        // Save to localStorage
        localStorage.setItem('ellorium_token', userToken);
        localStorage.setItem('ellorium_user', JSON.stringify(newUser));
        localStorage.setItem('ellorium_refresh_token', refreshToken);
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ellorium_token');
    localStorage.removeItem('ellorium_user');
    localStorage.removeItem('ellorium_refresh_token');
  };

  const updateProfile = async (userData: Partial<User>): Promise<void> => {
    try {
      const response = await axios.put('/auth/profile', userData);

      if (response.data.success) {
        const updatedUser = response.data.data;
        setUser(updatedUser);
        localStorage.setItem('ellorium_user', JSON.stringify(updatedUser));
      } else {
        throw new Error(response.data.message || 'Profile update failed');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Profile update failed';
      throw new Error(errorMessage);
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile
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
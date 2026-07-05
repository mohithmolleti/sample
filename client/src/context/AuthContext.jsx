import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('printarcus_token') || null);
  const [loading, setLoading] = useState(true);

  // Initialize and check user session from stored token
  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const response = await api.get('/auth/profile');
          setUser(response.data.user);
        } catch (error) {
          console.error('Session restoration failed:', error);
          logout();
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: jwtToken, user: userData } = response.data;
      
      localStorage.setItem('printarcus_token', jwtToken);
      localStorage.setItem('printarcus_user', JSON.stringify(userData));
      
      setToken(jwtToken);
      setUser(userData);
      setLoading(false);
      return { success: true, user: userData };
    } catch (error) {
      setLoading(false);
      const message = error.response?.data?.message || 'Login failed. Please check your credentials.';
      return { success: false, message };
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', userData);
      const { token: jwtToken, user: registeredUser } = response.data;
      
      localStorage.setItem('printarcus_token', jwtToken);
      localStorage.setItem('printarcus_user', JSON.stringify(registeredUser));
      
      setToken(jwtToken);
      setUser(registeredUser);
      setLoading(false);
      return { success: true, user: registeredUser };
    } catch (error) {
      setLoading(false);
      const message = error.response?.data?.message || 'Registration failed. Please check your inputs.';
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('printarcus_token');
    localStorage.removeItem('printarcus_user');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      const updatedUser = response.data.user;
      localStorage.setItem('printarcus_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true, message: response.data.message };
    } catch (error) {
      const message = error.response?.data?.message || 'Error updating profile details.';
      return { success: false, message };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await api.put('/auth/change-password', { currentPassword, newPassword });
      return { success: true, message: response.data.message };
    } catch (error) {
      const message = error.response?.data?.message || 'Error updating password.';
      return { success: false, message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

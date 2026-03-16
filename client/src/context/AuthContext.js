import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isLoading: false,
  isAuthenticated: false,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
      };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
      };
    case 'LOGIN_FAILURE':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: false,
        user: null,
        token: null,
      };
    case 'LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        token: null,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    if (state.token) {
      localStorage.setItem('token', state.token);
    } else {
      localStorage.removeItem('token');
    }
  }, [state.token]);

  // Normalize raw employee/customer from getMe into a consistent shape
  const normalizeUser = (rawUser) => {
    if (!rawUser) return null;
    // Employee: has jobTitle relation
    if (rawUser.jobTitle) {
      return {
        id: rawUser.id,
        firstName: rawUser.firstName,
        lastName: rawUser.lastName,
        email: rawUser.email,
        username: rawUser.username,
        role: rawUser.jobTitle.title,
        shopId: rawUser.shopId,
        shopName: rawUser.shop?.name,
      };
    }
    // Customer: has no jobTitle
    return { ...rawUser, role: 'customer' };
  };

  useEffect(() => {
    const verifyToken = async () => {
      if (state.token && !state.user) {
        try {
          dispatch({ type: 'SET_LOADING', payload: true });
          const response = await authAPI.getMe();
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: {
              user: normalizeUser(response.data.data?.user || response.data.user),
              token: state.token,
            },
          });
        } catch (error) {
          console.error('Token verification failed:', error);
          dispatch({ type: 'LOGOUT' });
        } finally {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      }
    };

    verifyToken();
  }, [state.token]);

  const login = async (credentials, isEmployee = false) => {
    try {
      dispatch({ type: 'LOGIN_START' });
      const endpoint = isEmployee ? '/auth/login/employee' : '/auth/login/customer';
      const response = await authAPI.post(endpoint, credentials);
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: response.data.data,
      });

      toast.success(`Welcome back, ${response.data.data.user.firstName}!`);
      return response.data;
    } catch (error) {
      dispatch({ type: 'LOGIN_FAILURE' });
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      throw error;
    }
  };

  const register = async (userData, isEmployee = false) => {
    try {
      dispatch({ type: 'LOGIN_START' });
      const endpoint = isEmployee ? '/auth/register/employee' : '/auth/register/customer';
      const response = await authAPI.post(endpoint, userData);
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: response.data.data,
      });

      toast.success(`Welcome to Delivery.PS, ${response.data.data.user.firstName}!`);
      return response.data;
    } catch (error) {
      dispatch({ type: 'LOGIN_FAILURE' });
      const message = error.response?.data?.message || error.message || 'Registration failed';
      toast.error(message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      if (state.token) {
        await authAPI.post('/auth/logout');
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: 'LOGOUT' });
      toast.success('Logged out successfully');
    }
  };

  const updateUser = (userData) => {
    dispatch({
      type: 'UPDATE_USER',
      payload: userData,
    });
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    updateUser,
    dispatch,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

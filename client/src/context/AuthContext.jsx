import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('sh_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('sh_token')));

  const persistAuth = (userData, token) => {
    if (token) localStorage.setItem('sh_token', token);
    localStorage.setItem('sh_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('sh_token');
    localStorage.removeItem('sh_user');
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('sh_token');
    if (!token) {
      setLoading(false);
      return;
    }
    axiosClient
      .get('/auth/profile')
      .then((res) => {
        persistAuth(res.data.user);
      })
      .catch(() => {
        logout();
      })
      .finally(() => setLoading(false));
  }, [logout]);

  const login = async (email, password) => {
    const res = await axiosClient.post('/auth/login', { email, password });
    persistAuth(res.data.user, res.data.token);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await axiosClient.post('/auth/register', payload);
    persistAuth(res.data.user, res.data.token);
    return res.data.user;
  };

  const updateUser = (updatedUser) => {
    persistAuth(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

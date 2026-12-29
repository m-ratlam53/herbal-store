import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import * as authService from '../services/authService.js';
import { setStoredAuthToken } from '../services/api.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const requestIdRef = useRef(0);

  const refreshUser = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      const { data } = await authService.getMe();
      if (requestId === requestIdRef.current) setUser(data);
    } catch {
      if (requestId === requestIdRef.current) {
        setStoredAuthToken(null);
        setUser(null);
      }
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (creds) => {
    requestIdRef.current++;
    const { data } = await authService.login(creds);
    setStoredAuthToken(data.token);
    setUser(data);
    setLoading(false);
    return data;
  };

  const register = async (creds) => {
    requestIdRef.current++;
    const { data } = await authService.register(creds);
    setStoredAuthToken(data.token);
    setUser(data);
    setLoading(false);
    return data;
  };

  const logout = async () => {
    requestIdRef.current++;
    await authService.logout();
    setStoredAuthToken(null);
    setUser(null);
    setLoading(false);
  };

  const deleteAccount = async (password) => {
    requestIdRef.current++;
    await authService.deleteAccount(password);
    setStoredAuthToken(null);
    setUser(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, deleteAccount, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

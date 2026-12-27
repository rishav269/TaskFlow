import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, errorMessage, setUnauthorizedHandler } from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const restore = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setUser((await authApi.me()).data.user);
    } catch (err) {
      if (err.response?.status !== 401) setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    restore();
  }, [restore]);

  const value = {
    user,
    loading,
    error,
    retry: restore,
    login: async (data) => setUser((await authApi.login(data)).data.user),
    register: async (data) => setUser((await authApi.register(data)).data.user),
    logout: async () => {
      await authApi.logout();
      setUser(null);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

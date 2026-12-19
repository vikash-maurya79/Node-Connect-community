import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { setApiToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((nextUser, nextToken) => {
    setUser(nextUser || null);
    setToken(nextToken || null);
    setApiToken(nextToken || null);
  }, []);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const res = await api.get('/auth/session');
        if (active && res.data?.authenticated && res.data?.user) {
          applySession(res.data.user, res.data.token || null);
        } else if (active) {
          applySession(null, null);
        }
      } catch {
        if (active) {
          applySession(null, null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, [applySession]);

  const register = useCallback(
    async ({ name, email, password, confirmPassword, role }) => {
      const res = await api.post('/auth/register', {
        name,
        email,
        password,
        confirmPassword,
        role,
      });
      applySession(res.data.user, res.data.token);
      return res.data.user;
    },
    [applySession]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const res = await api.post('/auth/login', { email, password });
      applySession(res.data.user, res.data.token);
      return res.data.user;
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      applySession(null, null);
    }
  }, [applySession]);

  const getDashboardPath = useCallback((roleValue) => {
    const r = roleValue || user?.role;
    return r === 'interviewer' ? '/dashboard/interviewer' : '/dashboard/interviewee';
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

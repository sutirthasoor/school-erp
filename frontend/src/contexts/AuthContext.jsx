import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedModule, setSelectedModule] = useState(null);
  // Super admin: school currently being managed ({id, name}); persisted so refresh keeps it
  const [activeSchool, setActiveSchool] = useState(() => {
    try { return JSON.parse(localStorage.getItem('activeSchool')) || null; } catch { return null; }
  });

  const selectSchool = (school) => {
    if (school) {
      localStorage.setItem('schoolId', school.id);
      localStorage.setItem('activeSchool', JSON.stringify({ id: school.id, name: school.name }));
      setActiveSchool({ id: school.id, name: school.name });
    } else {
      localStorage.removeItem('schoolId');
      localStorage.removeItem('activeSchool');
      setActiveSchool(null);
    }
  };

  const clearSession = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('schoolId');
    localStorage.removeItem('activeSchool');
    setUser(null);
    setUserRole(null);
    setActiveSchool(null);
    setSelectedModule(null);
  };

  // api.js fires this on any 401 from a protected endpoint
  useEffect(() => {
    const onExpired = () => { clearSession(); toast.error('Session expired. Please sign in again.'); };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  // Helper: read token from localStorage
  const getToken = () => localStorage.getItem('token');

  // Helper: build auth headers
  const authHeaders = () => {
    const token = getToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  // On mount: restore session from stored token
  useEffect(() => {
    const restoreSession = async () => {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/auth/me`, { headers: authHeaders() });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.success && data.data) {
          setUser(data.data);
          setUserRole(data.data.role);
          localStorage.setItem('user', JSON.stringify(data.data));
        } else if (res.status === 401 || res.status === 403) {
          // Token genuinely invalid/expired (or school suspended) — only then drop the session
          clearSession();
        } else {
          throw new Error(data.message || `HTTP ${res.status}`);
        }
      } catch (err) {
        // Network/server hiccup: do NOT log the user out. Fall back to the cached profile.
        console.error('Session restore failed (keeping token):', err);
        try {
          const cached = JSON.parse(localStorage.getItem('user'));
          if (cached?.role) { setUser(cached); setUserRole(cached.role); }
        } catch { /* ignore */ }
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (email, password, moduleName = null) => {
  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Invalid email or password');
    }

    const { user: loggedInUser, token } = data.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    // fresh login: forget any school the previous (super admin) session was acting in
    localStorage.removeItem('schoolId');
    localStorage.removeItem('activeSchool');
    setActiveSchool(null);

    setUser(loggedInUser);
    setUserRole(loggedInUser.role);

    if (moduleName) setSelectedModule(moduleName);

    toast.success('Login successful!');

    return { success: true, user: loggedInUser };   // ← return the user
  } catch (error) {
    toast.error(error.message || 'Login failed.');
    return { success: false, error: error.message };
  }
};

  const register = async (email, password, name, role = 'teacher') => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Registration failed');
      }

      const { user: newUser, token } = data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(newUser));

      setUser(newUser);
      setUserRole(newUser.role);

      toast.success('Account created!');
      return { success: true };
    } catch (error) {
      toast.error(error.message || 'Registration failed.');
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, { method: 'POST', headers: authHeaders() }).catch(() => {});
    } finally {
      clearSession();
      toast.success('Logged out successfully');
    }
  };

  const value = {
    user,
    userRole,
    loading,
    selectedModule,
    setSelectedModule,
    activeSchool,
    selectSchool,
    school: user?.school || null,
    isSuperAdmin: userRole === 'super_admin',
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin: userRole === 'admin' || userRole === 'super_admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
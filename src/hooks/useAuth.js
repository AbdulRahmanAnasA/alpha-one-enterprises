import { useState, useCallback } from 'react';

const AUTH_STORAGE_KEY = 'aoe_staff_auth_v1';

/**
 * DEMO ONLY authentication helper.
 * Hardcoded staff credentials for quick demo walkthrough:
 *   Username: admin
 *   Password: 1234
 * For production, replace this with Supabase Auth (email/password + RLS roles).
 */
export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved)?.loggedIn === true : false;
    } catch {
      return false;
    }
  });

  const login = useCallback((username, password) => {
    const u = (username || '').trim().toLowerCase();
    const p = (password || '').trim();

    if (u === 'admin' && p === '1234') {
      const session = {
        loggedIn: true,
        user: 'admin',
        role: 'Store Manager',
        loggedInAt: new Date().toISOString(),
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      setIsAuthenticated(true);
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid credentials. Demo login is admin / 1234.',
    };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setIsAuthenticated(false);
  }, []);

  return { isAuthenticated, login, logout };
}

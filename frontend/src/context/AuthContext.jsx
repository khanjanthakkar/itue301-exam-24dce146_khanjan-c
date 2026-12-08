import { createContext, useCallback, useContext, useState } from 'react';
import { API_URL } from '../api';

const AuthContext = createContext(null);

// restore a previous session after a page refresh
const saved = JSON.parse(localStorage.getItem('swiftparcel-auth') || 'null');

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(saved || { customer: null, token: null, role: null });

  async function login(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');

    const next = { customer: data.customer, token: data.token, role: data.customer.role };
    localStorage.setItem('swiftparcel-auth', JSON.stringify(next));
    setAuth(next);
    return next;
  }

  // stable reference so it can safely be used in useEffect dependencies
  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel-auth');
    setAuth({ customer: null, token: null, role: null });
  }, []);

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

// hooks/useAuth.jsx (version mise à jour)
import { useState, useEffect, createContext, useContext } from 'react';

const API = 'http://localhost:3000/api/auth';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (!storedToken) { 
      setLoading(false); 
      return; 
    }
    setToken(storedToken);
    fetch(`${API}/me`, { 
      headers: { Authorization: `Bearer ${storedToken}` } 
    })
      .then(r => r.ok ? r.json() : null)
      .then(u => { 
        setUser(u); 
        setLoading(false); 
      })
      .catch(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const r = await fetch(`${API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.message);
    localStorage.setItem('token', data.token);
    setToken(data.token);
    const me = await fetch(`${API}/me`, { 
      headers: { Authorization: `Bearer ${data.token}` } 
    });
    const userData = await me.json();
    setUser(userData);
    return userData;
  }

  async function register(fields) {
    const r = await fetch(`${API}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.message);
    localStorage.setItem('token', data.token);
    setToken(data.token);
    const me = await fetch(`${API}/me`, { 
      headers: { Authorization: `Bearer ${data.token}` } 
    });
    const userData = await me.json();
    setUser(userData);
    return userData;
  }

  function logout() {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      setUser,  
      token,    
      loading, 
      login, 
      register, 
      logout,
      forgotPassword, 
      resetPassword,    
    }}>
      {children}
    </AuthContext.Provider>
  );
}

async function forgotPassword(email) {
    const r = await fetch(`${API}/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.message);
    return data;
  }

  async function resetPassword(token, password) {
    const r = await fetch(`${API}/reset-password/${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.message);
    return data;
  }

export const useAuth = () => useContext(AuthContext);
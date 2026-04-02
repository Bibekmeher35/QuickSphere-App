import { useEffect, useState } from 'react';
import { api, loadStoredToken, setToken } from './api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = loadStoredToken();
    if (!t) {
      setReady(true);
      return;
    }
    api
      .get('/api/auth/me')
      .then((r) => {
        const u = r.data.user;
        if (u.role === 'admin') setUser(u);
        else {
          setToken(null);
        }
      })
      .catch(() => setToken(null))
      .finally(() => setReady(true));
  }, []);

  if (!ready) return <div className="loading-screen"><div className="mesh-bg" /><div className="spinner" /></div>;

  if (!user) {
    return <Login onLoggedIn={(u) => setUser(u)} />;
  }

  return (
    <Dashboard
      user={user}
      onLogout={() => {
        setToken(null);
        setUser(null);
      }}
    />
  );
}

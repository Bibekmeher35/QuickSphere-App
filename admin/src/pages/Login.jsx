import { useState } from 'react';
import { api, setToken } from '../api';

export default function Login({ onLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/login', { email, password, role: 'admin' });
      setToken(data.token);
      onLoggedIn(data.user);
    } catch (ex) {
      setErr(ex.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="mesh-bg" />
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">⚡</div>
          <div>
            <h1>QuickSphere <span>Admin</span></h1>
            <div className="brand-sub">Control Panel</div>
          </div>
        </div>

        <h2>Welcome back</h2>
        <p className="sub">Sign in to your admin dashboard</p>

        <form onSubmit={submit}>
          <div className="field">
            <label>Email address</label>
            <input
              type="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@quicksphere.com"
              required autoComplete="username"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <div className="pw-row">
              <input
                type={show ? 'text' : 'password'} value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required autoComplete="current-password"
              />
              <button type="button" className="btn-ghost" onClick={() => setShow(!show)}>
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {err && <div className="err-msg">⚠ {err}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in →'}
          </button>
        </form>
      </div>
    </div>
  );
}

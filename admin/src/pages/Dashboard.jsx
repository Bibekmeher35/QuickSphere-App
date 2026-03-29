import { useEffect, useState } from 'react';
import { api, setToken } from '../api';

const NAV = [
  { id: 'analytics', icon: '📊', label: 'Analytics' },
  { id: 'users',     icon: '👥', label: 'Users' },
  { id: 'providers', icon: '🔧', label: 'Providers' },
  { id: 'bookings',  icon: '📅', label: 'Bookings' },
];

const PAGE_META = {
  analytics: { title: 'Analytics',  desc: 'Platform overview & revenue' },
  users:     { title: 'Users',       desc: 'Registered customer accounts' },
  providers: { title: 'Providers',   desc: 'Service providers & approvals' },
  bookings:  { title: 'Bookings',    desc: 'All booking records' },
};

const LC_STEPS = [
  { key: 'pending',   icon: '⏳', label: 'Pending',   cls: 'pending' },
  { key: 'confirmed', icon: '✅', label: 'Confirmed',  cls: 'confirmed' },
  { key: 'completed', icon: '🏁', label: 'Completed',  cls: 'completed' },
  { key: 'paid',      icon: '💳', label: 'Paid',       cls: 'paid' },
];

const BAR_COLORS = [
  'linear-gradient(180deg,#f59e0b,#d97706)',
  'linear-gradient(180deg,#3b82f6,#2563eb)',
  'linear-gradient(180deg,#10b981,#059669)',
  'linear-gradient(180deg,#8b5cf6,#7c3aed)',
];

function StatusBadge({ value }) {
  const map = {
    pending: 'badge-pending', confirmed: 'badge-confirmed',
    completed: 'badge-completed', paid: 'badge-paid',
    true: 'badge-yes', false: 'badge-no',
    admin: 'badge-admin', customer: 'badge-customer', provider: 'badge-provider',
  };
  const key = String(value).toLowerCase();
  return <span className={`badge ${map[key] || 'badge-pending'}`}>{String(value)}</span>;
}

function BarChart({ data }) {
  if (!data?.length) return <div style={{ color: 'var(--muted)', fontSize: 13, padding: '20px' }}>No data</div>;
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div className="bar-chart">
      <div className="bars">
        {data.map((d, i) => (
          <div className="bar-col" key={d._id}>
            <div
              className="bar-fill"
              data-val={d.count}
              style={{
                height: `${Math.max((d.count / max) * 100, 4)}%`,
                background: BAR_COLORS[i % BAR_COLORS.length],
                boxShadow: `0 0 12px ${['rgba(245,158,11,0.4)','rgba(59,130,246,0.4)','rgba(16,185,129,0.4)','rgba(139,92,246,0.4)'][i % 4]}`,
              }}
            />
            <div className="bar-label">{d._id}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BookingLifecycle({ data }) {
  const countMap = Object.fromEntries(
    (data || []).map((d) => [String(d._id || '').toLowerCase(), d.count])
  );
  return (
    <div className="lifecycle">
      {LC_STEPS.map((step, i) => (
        <>
          <div className="lc-step" key={step.key}>
            <div className={`lc-dot ${step.cls}`}>{step.icon}</div>
            <div className="lc-label">{step.label}</div>
            <div className="lc-count">{countMap[step.key] ?? 0} bookings</div>
          </div>
          {i < LC_STEPS.length - 1 && <div className="lc-connector" key={`conn-${i}`} />}
        </>
      ))}
    </div>
  );
}

export default function Dashboard({ user, onLogout }) {
  const [users, setUsers]         = useState([]);
  const [providers, setProviders] = useState([]);
  const [bookings, setBookings]   = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [tab, setTab]             = useState('analytics');
  const [msg, setMsg]             = useState('');

  async function refresh() {
    setMsg('');
    try {
      const [u, p, b, a] = await Promise.all([
        api.get('/api/admin/users'),
        api.get('/api/admin/providers'),
        api.get('/api/admin/bookings'),
        api.get('/api/admin/analytics'),
      ]);
      setUsers(u.data.users || []);
      setProviders(p.data.providers || []);
      setBookings(b.data.bookings || []);
      setAnalytics(a.data || null);
    } catch (e) {
      if (e.response?.status === 401) { setToken(null); onLogout(); return; }
      setMsg(e.response?.data?.error || 'Failed to load data');
    }
  }

  useEffect(() => { refresh(); }, []);

  async function approve(id) {
    setMsg('');
    try {
      await api.patch(`/api/admin/providers/${id}/approve`);
      await refresh();
    } catch (e) {
      if (e.response?.status === 401) { setToken(null); onLogout(); return; }
      setMsg(e.response?.data?.error || 'Approve failed');
    }
  }

  function logout() { setToken(null); onLogout(); }

  const meta = PAGE_META[tab];
  const initials = (user?.name || 'A').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <div className="mesh-bg" />
      <div className="dash-layout">
        {/* ── Neon Sidebar ── */}
        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="brand-icon">⚡</div>
            <div>
              <div className="brand-name">QuickSphere</div>
              <div className="brand-badge">Admin Panel</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {NAV.map(({ id, icon, label }) => (
              <button
                key={id}
                className={`nav-item ${tab === id ? 'active' : ''}`}
                onClick={() => setTab(id)}
              >
                <span className="nav-icon">{icon}</span>
                {label}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="user-info">
              <div className="avatar">{initials}</div>
              <div>
                <div className="user-name">{user?.name || 'Admin'}</div>
                <div className="user-role">Administrator</div>
              </div>
            </div>
            <button className="btn-logout" onClick={logout}>
              <span>🚪</span> Sign out
            </button>
          </div>
        </aside>

        {/* ── Main ── */}
        <div className="main-content">
          <header className="topbar">
            <div className="topbar-title">
              <h2>{meta.title}</h2>
              <p>{meta.desc}</p>
            </div>
            <div className="topbar-actions">
              <button className="btn-refresh" onClick={refresh}>↻ Refresh</button>
            </div>
          </header>

          <div className="page-body">
            {msg && <div className="banner-err">⚠ {msg}</div>}

            {/* ── Analytics ── */}
            {tab === 'analytics' && (
              <>
                {/* Gradient Stat Cards */}
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon purple">💰</div>
                    <div>
                      <div className="stat-value">₹{(analytics?.revenue?.totalRevenue ?? 0).toLocaleString('en-IN')}</div>
                      <div className="stat-label">Total Revenue</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon blue">📅</div>
                    <div>
                      <div className="stat-value">{bookings.length}</div>
                      <div className="stat-label">Total Bookings</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon green">👥</div>
                    <div>
                      <div className="stat-value">{users.length}</div>
                      <div className="stat-label">Registered Users</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon orange">🔧</div>
                    <div>
                      <div className="stat-value">{providers.length}</div>
                      <div className="stat-label">Providers</div>
                    </div>
                  </div>
                </div>

                {/* Booking Lifecycle */}
                <div className="card lifecycle-wrap" style={{ marginBottom: 20 }}>
                  <div className="card-header">
                    <h3>🔄 Booking Lifecycle</h3>
                  </div>
                  <BookingLifecycle data={analytics?.bookingsByStatus} />
                </div>

                {/* Bar Chart */}
                <div className="card bar-chart-wrap" style={{ marginBottom: 20 }}>
                  <div className="card-header">
                    <h3>📊 Bookings by Status</h3>
                  </div>
                  <BarChart data={analytics?.bookingsByStatus} />
                </div>

                {/* Revenue + Users by Role */}
                <div className="analytics-grid">
                  <div className="card">
                    <div className="card-header"><h3>📈 Revenue Summary</h3></div>
                    <div className="card-body">
                      <div className="revenue-big">₹{(analytics?.revenue?.totalRevenue ?? 0).toLocaleString('en-IN')}</div>
                      <div className="revenue-sub">from {analytics?.revenue?.paidBookings ?? 0} paid bookings</div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><h3>👤 Users by Role</h3></div>
                    <div className="card-body">
                      <div className="status-list">
                        {(analytics?.usersByRole || []).map((r) => (
                          <div className="status-row" key={r._id}>
                            <StatusBadge value={r._id} />
                            <span className="status-count">{r.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ── Users ── */}
            {tab === 'users' && (
              <div className="table-card">
                <div className="table-header">
                  <h3>👥 All Users</h3>
                  <span className="count-badge">{users.length} total</span>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td><strong>{u.name}</strong></td>
                          <td>{u.email}</td>
                          <td><StatusBadge value={u.role} /></td>
                          <td className="text-muted">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── Providers ── */}
            {tab === 'providers' && (
              <div className="table-card">
                <div className="table-header">
                  <h3>🔧 Service Providers</h3>
                  <span className="count-badge">{providers.length} total</span>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Name</th><th>Area</th><th>Approved</th><th>Linked User</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {providers.map((p) => (
                        <tr key={p._id}>
                          <td><strong>{p.name}</strong></td>
                          <td>{p.locationText}</td>
                          <td><StatusBadge value={p.approved} /></td>
                          <td className="text-muted">{p.userId?.email || '—'}</td>
                          <td>
                            {!p.approved
                              ? <button className="btn-approve" onClick={() => approve(p._id)}>Approve</button>
                              : <span className="text-muted">—</span>
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── Bookings ── */}
            {tab === 'bookings' && (
              <div className="table-card">
                <div className="table-header">
                  <h3>📅 All Bookings</h3>
                  <span className="count-badge">{bookings.length} total</span>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Service</th>
                        <th>Customer</th>
                        <th>Provider</th>
                        <th>Status</th>
                        <th>Price</th>
                        <th>Paid</th>
                        <th>Payment ref.</th>
                        <th>Scheduled</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b._id}>
                          <td><strong>{b.serviceId?.name || '—'}</strong></td>
                          <td>{b.userId?.email || '—'}</td>
                          <td>{b.providerId?.name || '—'}</td>
                          <td><StatusBadge value={b.status} /></td>
                          <td>₹{Number(b.price || 0).toLocaleString('en-IN')}</td>
                          <td className="text-muted">
                            {b.paidAt ? new Date(b.paidAt).toLocaleString() : '—'}
                          </td>
                          <td className="text-muted" style={{ fontSize: 12, maxWidth: 140 }}>
                            {b.razorpay?.paymentId || '—'}
                          </td>
                          <td className="text-muted">{b.scheduledAt ? new Date(b.scheduledAt).toLocaleString() : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

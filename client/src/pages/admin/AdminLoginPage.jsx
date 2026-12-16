import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role !== 'admin') {
        logout();
        setError('This account does not have administrator privileges.');
        return;
      }
      showToast('Signed in to Admin Portal');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Admin login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container page-section" style={{ maxWidth: 460 }}>
      <div className="card card-pad">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span className="stat-icon" style={{ width: 38, height: 38 }}>
            <ShieldCheck size={20} />
          </span>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Admin Portal Login</h1>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Restricted to restaurant managers & staff
            </p>
          </div>
        </div>

        {error && <div className="alert alert-error" style={{ marginTop: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ marginTop: 16 }} autoComplete="off">
          <div className="form-group">
            <label htmlFor="adminEmail" className="form-label">Admin Email</label>
            <input
              id="adminEmail"
              name="admin_login_email"
              type="email"
              className="form-control"
              placeholder="admin@restaurant.com"
              autoComplete="off"
              readOnly
              onFocus={(e) => e.target.removeAttribute('readonly')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="adminPassword" className="form-label">Password</label>
            <input
              id="adminPassword"
              name="admin_login_password"
              type="password"
              className="form-control"
              placeholder="Enter admin password"
              autoComplete="new-password"
              readOnly
              onFocus={(e) => e.target.removeAttribute('readonly')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-secondary" style={{ width: '100%' }} disabled={loading}>
            <ShieldCheck size={17} /> {loading ? 'Verifying...' : 'Access Admin Dashboard'}
          </button>
        </form>
      </div>
    </main>
  );
}

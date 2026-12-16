import { useState, useEffect, useCallback } from 'react';
import { MapPinCheck, Users, Clock, LogOut } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';

export default function CheckInPage() {
  const [activeCheckIn, setActiveCheckIn] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [partySize, setPartySize] = useState(2);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const loadMyCheckIns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/checkins/my');
      setActiveCheckIn(res.data.activeCheckIn);
      setHistory(res.data.history || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load check-in status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyCheckIns();
  }, [loadMyCheckIns]);

  const handleCheckIn = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await axiosClient.post('/checkins', { partySize: Number(partySize), note });
      setActiveCheckIn(res.data.checkIn);
      setNote('');
      showToast(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to check in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await axiosClient.patch('/checkins/my/checkout');
      setActiveCheckIn(null);
      setHistory((prev) => [res.data.checkIn, ...prev]);
      showToast(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not check out.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container page-section" style={{ maxWidth: 820 }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Restaurant Check-In</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
          Arriving for dine-in? Let our host desk know you are here in seconds.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card card-pad">Checking your dine-in status...</div>
      ) : activeCheckIn ? (
        <section className="card card-pad" style={{ borderColor: '#b2f2bb', background: '#f8fff9', marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <span className="badge badge-active" style={{ marginBottom: 10 }}>
                <MapPinCheck size={14} /> Currently Checked In
              </span>
              <h2 style={{ fontSize: '1.3rem', marginBottom: 6 }}>
                Party of {activeCheckIn.partySize}
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={15} /> Checked in at {new Date(activeCheckIn.checkedInAt).toLocaleString()}
              </p>
              {activeCheckIn.note && (
                <p style={{ marginTop: 8, fontSize: '0.92rem' }}>
                  <strong>Note:</strong> {activeCheckIn.note}
                </p>
              )}
            </div>

            <button
              type="button"
              className="btn btn-outline"
              onClick={handleCheckOut}
              disabled={submitting}
            >
              <LogOut size={16} /> {submitting ? 'Checking out...' : 'Check Out'}
            </button>
          </div>
        </section>
      ) : (
        <section className="card card-pad" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="var(--primary)" /> Quick Check-In
          </h3>

          <form onSubmit={handleCheckIn}>
            <div className="form-group">
              <label htmlFor="partySize" className="form-label">Party Size (1 – 20 guests)</label>
              <input
                id="partySize"
                type="number"
                min={1}
                max={20}
                className="form-control"
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="checkInNote" className="form-label">Optional Note</label>
              <input
                id="checkInNote"
                type="text"
                className="form-control"
                placeholder="e.g., Patio preferred, high chair needed..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={200}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <MapPinCheck size={17} /> {submitting ? 'Checking In...' : 'Check In Now'}
            </button>
          </form>
        </section>
      )}

      {history.length > 0 && (
        <section className="card card-pad">
          <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Recent Visits</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {history.map((item) => (
              <div
                key={item._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  background: 'var(--bg)',
                  borderRadius: 8,
                  fontSize: '0.88rem',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div>
                  <strong>Party of {item.partySize}</strong>
                  {item.note && <span style={{ color: 'var(--text-muted)' }}> — {item.note}</span>}
                </div>
                <div style={{ color: 'var(--text-muted)' }}>
                  {new Date(item.checkedInAt).toLocaleDateString()} • Checked Out
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

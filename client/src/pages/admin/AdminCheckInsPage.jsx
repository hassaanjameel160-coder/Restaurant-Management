import { useState, useEffect, useCallback } from 'react';
import { LogOut, RefreshCw, MapPinCheck } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';

export default function AdminCheckInsPage() {
  const [checkIns, setCheckIns] = useState([]);
  const [statusFilter, setStatusFilter] = useState('Active');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const loadCheckIns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`/checkins?status=${statusFilter}`);
      setCheckIns(res.data.checkIns || []);
    } catch {
      showToast('Failed to load check-ins', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadCheckIns();
  }, [loadCheckIns]);

  const handleMarkCheckedOut = async (id) => {
    try {
      const res = await axiosClient.patch(`/checkins/${id}/checkout`);
      showToast(res.data.message);
      loadCheckIns();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update check-in', 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Dine-In Check-Ins</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            View customers currently checked in at the restaurant and mark them checked out
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={loadCheckIns}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="category-pills" style={{ marginBottom: 18 }}>
        {['Active', 'CheckedOut', 'All'].map((st) => (
          <button
            key={st}
            type="button"
            className={`pill ${statusFilter === st ? 'active' : ''}`}
            onClick={() => setStatusFilter(st)}
          >
            {st === 'CheckedOut' ? 'Checked Out' : st}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="card-pad">Loading check-in records...</div>
        ) : checkIns.length === 0 ? (
          <div className="card-pad" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            <MapPinCheck size={36} style={{ margin: '0 auto 10px' }} />
            <div>No {statusFilter === 'Active' ? 'active' : ''} check-ins right now.</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Party Size</th>
                  <th>Note</th>
                  <th>Checked In At</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {checkIns.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{c.customer?.name || 'Customer'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {c.customer?.phone || c.customer?.email}
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>{c.partySize} guest(s)</td>
                    <td style={{ color: 'var(--text-muted)' }}>{c.note || '—'}</td>
                    <td style={{ fontSize: '0.85rem' }}>{new Date(c.checkedInAt).toLocaleString()}</td>
                    <td>
                      <span className={`badge ${c.status === 'Active' ? 'badge-active' : 'badge-muted'}`}>
                        {c.status === 'Active' ? 'Checked In' : 'Checked Out'}
                      </span>
                    </td>
                    <td>
                      {c.status === 'Active' ? (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleMarkCheckedOut(c._id)}
                        >
                          <LogOut size={14} /> Mark Checked Out
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Out {c.checkedOutAt ? new Date(c.checkedOutAt).toLocaleTimeString() : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { Search, History, X } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [detailModal, setDetailModal] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const { showToast } = useToast();

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const res = await axiosClient.get(`/admin/customers${q}`);
      setCustomers(res.data.customers || []);
    } catch {
      showToast('Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const openCustomerHistory = async (customerId) => {
    setDetailLoading(true);
    try {
      const res = await axiosClient.get(`/admin/customers/${customerId}`);
      setDetailModal(res.data);
    } catch {
      showToast('Failed to load customer order history', 'error');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Customers Directory</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Search customer accounts, contact information, and individual order history
        </p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="search"
            className="form-control"
            placeholder="Search customers by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="card-pad">Loading customers...</div>
        ) : customers.length === 0 ? (
          <div className="card-pad" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No customers match your search.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Address</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Joined</th>
                  <th>History</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 700 }}>{c.name}</td>
                    <td>
                      <div>{c.email}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.phone || 'No phone'}</div>
                    </td>
                    <td style={{ maxWidth: 220, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                      {c.address || '—'}
                    </td>
                    <td>{c.orderCount}</td>
                    <td style={{ fontWeight: 700 }}>${c.totalSpent.toFixed(2)}</td>
                    <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openCustomerHistory(c._id)}
                        disabled={detailLoading}
                      >
                        <History size={14} /> Orders
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detailModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box" style={{ maxWidth: 660 }}>
            <div className="modal-header">
              <div>
                <h3>{detailModal.customer.name}</h3>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {detailModal.customer.email} • {detailModal.customer.phone || 'No phone'}
                </div>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setDetailModal(null)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: 16, marginBottom: 18, background: 'var(--bg)', padding: 12, borderRadius: 8 }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Total Orders</div>
                <strong>{detailModal.summary.totalOrders}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Total Spent</div>
                <strong>${detailModal.summary.totalSpent.toFixed(2)}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Saved Address</div>
                <strong>{detailModal.customer.address || 'Not provided'}</strong>
              </div>
            </div>

            <h4 style={{ marginBottom: 10 }}>Order History</h4>
            {detailModal.orders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>This customer has not placed any orders yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {detailModal.orders.map((order) => (
                  <div key={order._id} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong>{order.orderNumber}</strong>
                        <OrderStatusBadge status={order.orderStatus} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                      <strong style={{ color: 'var(--primary)' }}>${order.totalAmount.toFixed(2)}</strong>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 6 }}>
                      {new Date(order.createdAt).toLocaleString()} •{' '}
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

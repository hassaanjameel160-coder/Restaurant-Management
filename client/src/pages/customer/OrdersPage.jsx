import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, XCircle, Receipt, Clock } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';
import OrderTracker from '../../components/OrderTracker';

const STATUS_FILTERS = [
  'All',
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Rejected',
];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const { showToast } = useToast();

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const res = await axiosClient.get(`/orders/my${query}`);
      setOrders(res.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (orderId, orderNumber) => {
    if (!window.confirm(`Cancel pending order ${orderNumber}?`)) return;
    setCancellingId(orderId);
    try {
      const res = await axiosClient.patch(`/orders/${orderId}/cancel`, {});
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.order : o)));
      showToast(`Order ${orderNumber} cancelled`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel order', 'error');
    } finally {
      setCancellingId('');
    }
  };

  return (
    <main className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Orders & Live Tracking</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            View order history, track kitchen progress, or cancel pending orders
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={fetchOrders}>
          <RefreshCw size={15} /> Refresh Status
        </button>
      </div>

      <div className="category-pills" style={{ marginBottom: 20 }}>
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            className={`pill ${statusFilter === st ? 'active' : ''}`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card card-pad">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="card card-pad" style={{ textAlign: 'center', padding: 48 }}>
          <Receipt size={42} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ marginBottom: 6 }}>No orders found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
            {statusFilter === 'All'
              ? "You haven't placed an order yet."
              : `No orders with status "${statusFilter}".`}
          </p>
          <Link to="/" className="btn btn-primary">
            Order Now
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 18 }}>
          {orders.map((order) => (
            <article key={order._id} className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 800 }}>{order.orderNumber}</h3>
                    <OrderStatusBadge status={order.orderStatus} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 6 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={14} /> {new Date(order.createdAt).toLocaleString()}
                    </span>
                    <span>• {order.fulfillmentType}</span>
                    <span>
                      • {order.paymentMethod === 'COD' ? 'Cash on Delivery' : `Online Mock (${order.mockPaymentDetails?.brand || 'Card'} •••• ${order.mockPaymentDetails?.last4 || '4242'})`}
                    </span>
                    {order.mockPaymentDetails?.transactionId && (
                      <span>• Ref: {order.mockPaymentDetails.transactionId}</span>
                    )}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
                    ${order.totalAmount.toFixed(2)}
                  </div>
                  {order.orderStatus === 'Pending' && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      style={{ marginTop: 8 }}
                      disabled={cancellingId === order._id}
                      onClick={() => handleCancelOrder(order._id, order.orderNumber)}
                    >
                      <XCircle size={14} />
                      {cancellingId === order._id ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  )}
                </div>
              </div>

              <OrderTracker
                status={order.orderStatus}
                fulfillmentType={order.fulfillmentType}
                rejectionReason={order.rejectionReason}
              />

              <div style={{ background: 'var(--bg)', borderRadius: 10, padding: 14, marginTop: 10 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
                  ITEMS ORDERED
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  {order.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <span style={{ fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                {order.deliveryAddress && (
                  <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: 10, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                    <strong>Delivery to:</strong> {order.deliveryAddress}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

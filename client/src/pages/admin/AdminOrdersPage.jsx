import { useState, useEffect, useCallback } from 'react';
import { Search, CheckCircle, XCircle, Eye, X, RefreshCw } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';

const NEXT_STATUS_OPTIONS = {
  Pending: ['Confirmed', 'Rejected'],
  Confirmed: ['Preparing', 'Ready', 'Out for Delivery', 'Delivered'],
  Preparing: ['Ready', 'Out for Delivery', 'Delivered'],
  Ready: ['Out for Delivery', 'Delivered'],
  'Out for Delivery': ['Delivered'],
  Delivered: [],
  Rejected: [],
  Cancelled: [],
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { showToast } = useToast();

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (paymentFilter !== 'All') params.set('paymentStatus', paymentFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await axiosClient.get(`/orders?${params.toString()}`);
      setOrders(res.data.orders || []);
    } catch {
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, paymentFilter, search, showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    let rejectionReason = '';
    if (nextStatus === 'Rejected') {
      rejectionReason = window.prompt('Optional reason for rejecting this order:', 'Kitchen capacity full') ?? '';
    }

    try {
      const res = await axiosClient.patch(`/orders/${orderId}/status`, {
        orderStatus: nextStatus,
        rejectionReason,
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.order : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(res.data.order);
      showToast(res.data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update order status', 'error');
    }
  };

  const handlePaymentStatusUpdate = async (orderId, paymentStatus) => {
    try {
      const res = await axiosClient.patch(`/orders/${orderId}/payment-status`, { paymentStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.order : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(res.data.order);
      showToast(res.data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update payment status', 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Order Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Confirm or reject incoming orders, progress kitchen status, and manage payment states
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={loadOrders}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="search"
            className="form-control"
            placeholder="Search order #, customer, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select
            className="form-control"
            style={{ width: 'auto', minWidth: 165 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Order Statuses</option>
            {['Pending', 'Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered', 'Rejected', 'Cancelled'].map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              )
            )}
          </select>

          <select
            className="form-control"
            style={{ width: 'auto', minWidth: 165 }}
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
          >
            <option value="All">All Payment Statuses</option>
            {['Pending', 'Paid', 'Failed', 'Refunded'].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="card-pad">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="card-pad" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No matching orders found.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items & Total</th>
                  <th>Order Status</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const nextOptions = NEXT_STATUS_OPTIONS[order.orderStatus] || [];
                  return (
                    <tr key={order._id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{order.orderNumber}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {new Date(order.createdAt).toLocaleString()}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{order.fulfillmentType}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{order.customer?.name || 'Customer'}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.contactPhone}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>${order.totalAmount.toFixed(2)}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                        </div>
                      </td>
                      <td>
                        <OrderStatusBadge status={order.orderStatus} />
                      </td>
                      <td>
                        <div style={{ display: 'grid', gap: 5 }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                            {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Mock Online'}
                          </span>
                          <select
                            className="form-control"
                            style={{ padding: '4px 8px', fontSize: '0.8rem', width: 120 }}
                            value={order.paymentStatus}
                            onChange={(e) => handlePaymentStatusUpdate(order._id, e.target.value)}
                            aria-label={`Payment status for ${order.orderNumber}`}
                          >
                            {['Pending', 'Paid', 'Failed', 'Refunded'].map((ps) => (
                              <option key={ps} value={ps}>
                                {ps}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                          {order.orderStatus === 'Pending' ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => handleStatusUpdate(order._id, 'Confirmed')}
                              >
                                <CheckCircle size={14} /> Confirm
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleStatusUpdate(order._id, 'Rejected')}
                              >
                                <XCircle size={14} /> Reject
                              </button>
                            </>
                          ) : nextOptions.length > 0 ? (
                            <select
                              className="form-control"
                              style={{ padding: '5px 8px', fontSize: '0.82rem', width: 148 }}
                              value=""
                              onChange={(e) => {
                                if (e.target.value) handleStatusUpdate(order._id, e.target.value);
                              }}
                              aria-label={`Update status for ${order.orderNumber}`}
                            >
                              <option value="">Advance status...</option>
                              {nextOptions.map((st) => (
                                <option key={st} value={st}>
                                  Mark {st}
                                </option>
                              ))}
                            </select>
                          ) : null}

                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setSelectedOrder(order)}
                            title="Inspect order details"
                          >
                            <Eye size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box" style={{ maxWidth: 620 }}>
            <div className="modal-header">
              <div>
                <h3>Order {selectedOrder.orderNumber}</h3>
                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                  <OrderStatusBadge status={selectedOrder.orderStatus} />
                  <PaymentStatusBadge status={selectedOrder.paymentStatus} />
                </div>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedOrder(null)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: 14, fontSize: '0.9rem' }}>
              <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 8 }}>
                <strong>Customer:</strong> {selectedOrder.customer?.name} ({selectedOrder.customer?.email})<br />
                <strong>Phone:</strong> {selectedOrder.contactPhone}<br />
                <strong>Type:</strong> {selectedOrder.fulfillmentType}
                {selectedOrder.deliveryAddress && (
                  <>
                    <br />
                    <strong>Address:</strong> {selectedOrder.deliveryAddress}
                  </>
                )}
                {selectedOrder.notes && (
                  <>
                    <br />
                    <strong>Notes:</strong> {selectedOrder.notes}
                  </>
                )}
              </div>

              <div>
                <h4 style={{ marginBottom: 8 }}>Items</h4>
                {selectedOrder.items.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                    <span>
                      {item.quantity} × {item.name}
                    </span>
                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontWeight: 800, fontSize: '1.05rem' }}>
                  <span>Total (incl. tax & delivery)</span>
                  <span style={{ color: 'var(--primary)' }}>${selectedOrder.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {selectedOrder.mockPaymentDetails?.transactionId && (
                <div className="alert alert-info" style={{ marginBottom: 0 }}>
                  <div>
                    <strong>Sandbox Transaction:</strong> {selectedOrder.mockPaymentDetails.transactionId}
                    <div style={{ fontSize: '0.82rem' }}>
                      {selectedOrder.mockPaymentDetails.brand} •••• {selectedOrder.mockPaymentDetails.last4}
                    </div>
                  </div>
                </div>
              )}

              {selectedOrder.statusHistory?.length > 0 && (
                <div>
                  <h4 style={{ marginBottom: 8 }}>Status History</h4>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {selectedOrder.statusHistory.map((h, i) => (
                      <div key={i} style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        <strong>{h.status}</strong> — {h.note} ({new Date(h.timestamp).toLocaleString()})
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

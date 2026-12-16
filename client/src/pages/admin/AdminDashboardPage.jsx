import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ClipboardList,
  Clock,
  Utensils,
  Users,
  MapPinCheck,
  ArrowRight,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard stats.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card card-pad">Loading dashboard statistics...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const { stats, statusBreakdown, recentOrders } = data;

  const statCards = [
    {
      label: 'Total Order Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      sub: `Paid: $${stats.paidRevenue.toFixed(2)}`,
      icon: DollarSign,
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: `${stats.deliveredOrders} delivered`,
      icon: ClipboardList,
    },
    {
      label: 'Pending Approval',
      value: stats.pendingOrders,
      sub: `${stats.activeOrders} in kitchen/transit`,
      icon: Clock,
    },
    {
      label: 'Menu Items',
      value: `${stats.availableFoods}/${stats.totalFoods}`,
      sub: `${stats.totalCategories} categories`,
      icon: Utensils,
    },
    {
      label: 'Registered Customers',
      value: stats.totalCustomers,
      sub: 'Active accounts',
      icon: Users,
    },
    {
      label: 'Active Check-Ins',
      value: stats.activeCheckIns,
      sub: 'Dine-in guests',
      icon: MapPinCheck,
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Admin Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Live overview of orders, revenue, menu availability, and dine-in guests
          </p>
        </div>
        <Link to="/admin/orders" className="btn btn-primary btn-sm">
          Manage Orders <ArrowRight size={15} />
        </Link>
      </div>

      <div className="stat-grid">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card stat-card">
              <div>
                <div className="stat-label">{card.label}</div>
                <div className="stat-value">{card.value}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {card.sub}
                </div>
              </div>
              <div className="stat-icon">
                <Icon size={21} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid-2" style={{ marginBottom: 24, gridTemplateColumns: '1fr 2fr' }}>
        <section className="card card-pad">
          <h3 style={{ fontSize: '1.05rem', marginBottom: 14 }}>Order Status Breakdown</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {Object.keys(statusBreakdown).length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No orders recorded yet.</p>
            ) : (
              Object.entries(statusBreakdown).map(([status, count]) => (
                <div
                  key={status}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 10px',
                    background: 'var(--bg)',
                    borderRadius: 8,
                  }}
                >
                  <OrderStatusBadge status={status} />
                  <strong>{count}</strong>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="card card-pad">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1.05rem' }}>Recent Orders</h3>
            <Link to="/admin/orders" style={{ fontSize: '0.86rem', color: 'var(--primary)', fontWeight: 600 }}>
              View all
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td style={{ fontWeight: 700 }}>{order.orderNumber}</td>
                    <td>{order.customer?.name || 'Customer'}</td>
                    <td style={{ fontWeight: 700 }}>${order.totalAmount.toFixed(2)}</td>
                    <td>
                      <OrderStatusBadge status={order.orderStatus} />
                    </td>
                    <td>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

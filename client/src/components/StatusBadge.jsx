const ORDER_BADGE_MAP = {
  Pending: 'badge-pending',
  Confirmed: 'badge-confirmed',
  Preparing: 'badge-preparing',
  Ready: 'badge-ready',
  'Out for Delivery': 'badge-delivery',
  Delivered: 'badge-delivered',
  Rejected: 'badge-rejected',
  Cancelled: 'badge-cancelled',
};

const PAYMENT_BADGE_MAP = {
  Pending: 'badge-pending',
  Paid: 'badge-paid',
  Failed: 'badge-failed',
  Refunded: 'badge-refunded',
};

export function OrderStatusBadge({ status }) {
  const cls = ORDER_BADGE_MAP[status] || 'badge-muted';
  return <span className={`badge ${cls}`}>{status}</span>;
}

export function PaymentStatusBadge({ status }) {
  const cls = PAYMENT_BADGE_MAP[status] || 'badge-muted';
  return <span className={`badge ${cls}`}>Payment: {status}</span>;
}

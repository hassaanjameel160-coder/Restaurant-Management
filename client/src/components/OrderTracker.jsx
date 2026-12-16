import { Check, XCircle } from 'lucide-react';

const DELIVERY_STEPS = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
const PICKUP_STEPS = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered'];

export default function OrderTracker({ status, fulfillmentType = 'Delivery', rejectionReason = '' }) {
  if (status === 'Cancelled' || status === 'Rejected') {
    return (
      <div className="alert alert-error" style={{ marginTop: 14 }}>
        <XCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Order {status}</strong>
          {rejectionReason && <div style={{ fontSize: '0.85rem', marginTop: 2 }}>Reason: {rejectionReason}</div>}
        </div>
      </div>
    );
  }

  const steps = fulfillmentType === 'Delivery' ? DELIVERY_STEPS : PICKUP_STEPS;
  const activeIdx = Math.max(0, steps.indexOf(status));

  return (
    <div className="order-steps" aria-label="Order progress tracker">
      {steps.map((step, idx) => {
        const isDone = idx < activeIdx || status === 'Delivered';
        const isCurrent = idx === activeIdx && status !== 'Delivered';
        return (
          <div key={step} className={`order-step ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
            <div className="order-step-dot">{isDone ? <Check size={14} /> : idx + 1}</div>
            <span>{step}</span>
          </div>
        );
      })}
    </div>
  );
}

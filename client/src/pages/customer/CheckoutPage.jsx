import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Banknote, CreditCard, CheckCircle2, ArrowLeft } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import MockPaymentBox from '../../components/MockPaymentBox';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fulfillmentType, setFulfillmentType] = useState('Delivery');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [mockCardPreset, setMockCardPreset] = useState('VISA_4242');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <main className="container page-section">
        <div className="card card-pad" style={{ textAlign: 'center', padding: 48 }}>
          <h2 style={{ marginBottom: 8 }}>No items to check out</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
            Add items from the menu before proceeding to checkout.
          </p>
          <Link to="/" className="btn btn-primary">
            Return to Menu
          </Link>
        </div>
      </main>
    );
  }

  const deliveryFee = fulfillmentType === 'Delivery' && subtotal < 35 ? 3.5 : 0;
  const tax = Number((subtotal * 0.05).toFixed(2));
  const totalAmount = Number((subtotal + deliveryFee + tax).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!contactPhone.trim() || contactPhone.trim().length < 6) {
      setError('Please enter a valid contact phone number (at least 6 characters).');
      return;
    }

    if (fulfillmentType === 'Delivery' && deliveryAddress.trim().length < 5) {
      setError('Please enter a complete delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({ foodId: i.foodId, quantity: i.quantity })),
        fulfillmentType,
        deliveryAddress: fulfillmentType === 'Delivery' ? deliveryAddress.trim() : '',
        contactPhone: contactPhone.trim(),
        notes: notes.trim(),
        paymentMethod,
        ...(paymentMethod === 'ONLINE_MOCK' ? { mockCardPreset } : {}),
      };

      const res = await axiosClient.post('/orders', payload);
      clearCart();
      showToast(`Order ${res.data.order.orderNumber} placed!`);
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container page-section">
      <Link to="/cart" className="btn btn-outline btn-sm" style={{ marginBottom: 18 }}>
        <ArrowLeft size={16} /> Back to Cart
      </Link>

      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: 20 }}>Checkout & Payment</h1>

      <form onSubmit={handleSubmit} className="checkout-layout">
        <div style={{ display: 'grid', gap: 20 }}>
          {error && <div className="alert alert-error">{error}</div>}

          <section className="card card-pad">
            <h3 style={{ marginBottom: 14 }}>1. Fulfillment & Contact Details</h3>

            <div className="form-group">
              <label className="form-label">Order Type</label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {['Delivery', 'Pickup', 'Dine-In'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`pill ${fulfillmentType === type ? 'active' : ''}`}
                    onClick={() => setFulfillmentType(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="contactPhone" className="form-label">Contact Phone *</label>
              <input
                id="contactPhone"
                type="text"
                className="form-control"
                placeholder="+1 (555) 123-4567"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
              />
            </div>

            {fulfillmentType === 'Delivery' && (
              <div className="form-group">
                <label htmlFor="deliveryAddress" className="form-label">Delivery Address *</label>
                <textarea
                  id="deliveryAddress"
                  rows={2}
                  className="form-control"
                  placeholder="Street address, apartment/suite, landmark..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="orderNotes" className="form-label">Kitchen / Delivery Notes (Optional)</label>
              <textarea
                id="orderNotes"
                rows={2}
                className="form-control"
                placeholder="Spice preference, allergies, gate code..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={300}
              />
            </div>
          </section>

          <section className="card card-pad">
            <h3 style={{ marginBottom: 14 }}>2. Payment Method</h3>

            <div className="grid-2" style={{ gap: 12 }}>
              <label
                style={{
                  border: paymentMethod === 'COD' ? '2px solid var(--primary)' : '1px solid var(--border)',
                  background: paymentMethod === 'COD' ? 'var(--primary-soft)' : 'var(--surface)',
                  borderRadius: 10,
                  padding: 14,
                  cursor: 'pointer',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  style={{ marginTop: 4 }}
                />
                <div>
                  <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Banknote size={17} /> Cash on Delivery
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
                    Pay in cash when your order arrives or at pickup counter.
                  </div>
                </div>
              </label>

              <label
                style={{
                  border: paymentMethod === 'ONLINE_MOCK' ? '2px solid var(--primary)' : '1px solid var(--border)',
                  background: paymentMethod === 'ONLINE_MOCK' ? 'var(--primary-soft)' : 'var(--surface)',
                  borderRadius: 10,
                  padding: 14,
                  cursor: 'pointer',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="ONLINE_MOCK"
                  checked={paymentMethod === 'ONLINE_MOCK'}
                  onChange={() => setPaymentMethod('ONLINE_MOCK')}
                  style={{ marginTop: 4 }}
                />
                <div>
                  <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CreditCard size={17} /> Mock Online Payment
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
                    Simulated gateway using safe sandbox test cards.
                  </div>
                </div>
              </label>
            </div>

            {paymentMethod === 'ONLINE_MOCK' && (
              <MockPaymentBox
                selectedPreset={mockCardPreset}
                onSelectPreset={setMockCardPreset}
                customerName={user?.name}
                amount={totalAmount}
              />
            )}
          </section>
        </div>

        <aside className="card card-pad">
          <h3 style={{ marginBottom: 14 }}>Order Summary</h3>
          <div style={{ display: 'grid', gap: 10, marginBottom: 16 }}>
            {items.map((item) => (
              <div key={item.foodId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span>
                  {item.quantity} × {item.name}
                </span>
                <span style={{ fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', marginBottom: 14 }} />

          <div style={{ display: 'grid', gap: 8, fontSize: '0.92rem', marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Delivery Fee</span>
              <span>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Tax (5%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.15rem', marginTop: 4 }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary)' }}>${totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={submitting}>
            <CheckCircle2 size={18} />
            {submitting
              ? 'Placing Order...'
              : paymentMethod === 'ONLINE_MOCK'
                ? `Simulate Pay & Place Order ($${totalAmount.toFixed(2)})`
                : `Place Order ($${totalAmount.toFixed(2)})`}
          </button>
        </aside>
      </form>
    </main>
  );
}

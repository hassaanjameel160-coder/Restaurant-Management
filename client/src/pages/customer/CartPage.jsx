import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();

  const estimatedTax = Number((subtotal * 0.05).toFixed(2));
  const deliveryFee = subtotal > 0 && subtotal < 35 ? 3.5 : 0;
  const estimatedTotal = Number((subtotal + estimatedTax + deliveryFee).toFixed(2));

  if (items.length === 0) {
    return (
      <main className="container page-section">
        <div className="card card-pad" style={{ textAlign: 'center', padding: 56 }}>
          <ShoppingBag size={44} color="var(--text-muted)" style={{ margin: '0 auto 14px' }} />
          <h2 style={{ marginBottom: 8 }}>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
            Looks like you haven&apos;t added any dishes yet. Browse our menu to get started.
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Menu
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800 }}>Your Cart</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Review quantities or proceed to checkout
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="checkout-layout">
        <div className="card">
          {items.map((item, idx) => (
            <div
              key={item.foodId}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                padding: 18,
                borderBottom: idx < items.length - 1 ? '1px solid var(--border)' : 'none',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 210 }}>
                <img
                  src={item.image || '/images/foods/chicken-biryani.jpg'}
                  alt={item.name}
                  style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 10, background: 'var(--surface-alt)' }}
                  onError={(e) => {
                    e.currentTarget.src = '/images/foods/chicken-biryani.jpg';
                  }}
                />
                <div>
                  <Link to={`/menu/${item.foodId}`} style={{ fontWeight: 700, fontSize: '1rem' }}>
                    {item.name}
                  </Link>
                  {item.categoryName && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.categoryName}</div>
                  )}
                  <div style={{ fontWeight: 700, color: 'var(--primary)', marginTop: 4 }}>
                    ${item.price.toFixed(2)} each
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => updateQuantity(item.foodId, item.quantity - 1)}
                    aria-label={`Decrease ${item.name} quantity`}
                  >
                    <Minus size={14} />
                  </button>
                  <span style={{ padding: '0 12px', fontWeight: 700 }}>{item.quantity}</span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => updateQuantity(item.foodId, item.quantity + 1)}
                    aria-label={`Increase ${item.name} quantity`}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div style={{ minWidth: 70, textAlign: 'right', fontWeight: 700 }}>
                  ${(item.price * item.quantity).toFixed(2)}
                </div>

                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeFromCart(item.foodId)}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="card card-pad">
          <h3 style={{ fontSize: '1.15rem', marginBottom: 16 }}>Order Summary</h3>
          <div style={{ display: 'grid', gap: 10, fontSize: '0.94rem', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Delivery Fee (Free $35+)</span>
              <span>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Estimated Tax (5%)</span>
              <span>${estimatedTax.toFixed(2)}</span>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem' }}>
              <span>Estimated Total</span>
              <span style={{ color: 'var(--primary)' }}>${estimatedTotal.toFixed(2)}</span>
            </div>
          </div>

          <Link to="/checkout" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
            Proceed to Checkout <ArrowRight size={17} />
          </Link>
        </aside>
      </div>
    </main>
  );
}

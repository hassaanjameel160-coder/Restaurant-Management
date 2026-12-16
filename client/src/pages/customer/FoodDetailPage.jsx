import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, ShoppingBag, Minus, Plus, Tag } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export default function FoodDetailPage() {
  const { id } = useParams();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);

  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { isAdmin } = useAuth();

  useEffect(() => {
    setLoading(true);
    axiosClient
      .get(`/foods/${id}`)
      .then((res) => setFood(res.data.food))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load food item.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container page-section">
        <div className="card card-pad">Loading dish details...</div>
      </div>
    );
  }

  if (error || !food) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">{error || 'Dish not found.'}</div>
        <Link to="/" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Menu
        </Link>
      </div>
    );
  }

  const handleAdd = () => {
    addToCart(food, quantity);
    showToast(`Added ${quantity} × ${food.name} to cart`);
  };

  return (
    <main className="container page-section">
      <Link to="/" className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Menu
      </Link>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="grid-2" style={{ gap: 0 }}>
          <div style={{ background: 'var(--surface-alt)', minHeight: 320 }}>
            <img
              src={food.image || '/images/foods/chicken-biryani.jpg'}
              alt={food.name}
              style={{ width: '100%', height: '100%', maxHeight: 440, objectFit: 'cover' }}
              onError={(e) => {
                e.currentTarget.src = '/images/foods/chicken-biryani.jpg';
              }}
            />
          </div>

          <div style={{ padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                {food.category?.name && (
                  <span className="badge badge-confirmed">{food.category.name}</span>
                )}
                <span className={`badge ${food.isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
                  {food.isAvailable ? 'Available Today' : 'Currently Unavailable'}
                </span>
                {food.isFeatured && <span className="badge badge-pending">Chef Featured</span>}
              </div>

              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>{food.name}</h1>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 16 }}>
                ${food.price.toFixed(2)}
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.65, marginBottom: 20 }}>
                {food.description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 20, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={16} /> Prep time: ~{food.prepTimeMinutes || 20} mins
                </span>
                {food.tags?.length > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Tag size={16} /> {food.tags.join(' • ')}
                  </span>
                )}
              </div>
            </div>

            {!isAdmin && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20, display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ borderRadius: 0 }}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>
                  <span style={{ padding: '0 16px', fontWeight: 700 }}>{quantity}</span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ borderRadius: 0 }}
                    onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  disabled={!food.isAvailable}
                  onClick={handleAdd}
                  style={{ flex: 1, minWidth: 200 }}
                >
                  <ShoppingBag size={18} />
                  {food.isAvailable
                    ? `Add to Cart — $${(food.price * quantity).toFixed(2)}`
                    : 'Currently Unavailable'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

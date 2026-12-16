import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingBag, Clock, Sparkles, MapPinCheck, SlidersHorizontal } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export default function MenuPage() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState('featured');

  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { isAdmin } = useAuth();

  useEffect(() => {
    axiosClient
      .get('/categories?activeOnly=true')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (availableOnly) params.set('available', 'true');
    if (sort) params.set('sort', sort);

    axiosClient
      .get(`/foods?${params.toString()}`)
      .then((res) => {
        if (active) setFoods(res.data.foods || []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Failed to load menu.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, selectedCategory, availableOnly, sort]);

  const handleQuickAdd = (food) => {
    addToCart(food, 1);
    showToast(`Added "${food.name}" to your cart`);
  };

  return (
    <main className="container page-section">
      <section className="hero">
        <div>
          
          <h1>Order Artisan Meals & Track Every Bite</h1>
          <p>
            Browse our chef-curated menu, customize your order, pay with Cash on Delivery or
            online checkout, and track preparation live.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <a href="#menu-catalog" className="btn btn-primary">
              Explore Menu
            </a>
            {!isAdmin && (
              <Link
                to="/check-in"
                className="btn"
                style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
              >
                <MapPinCheck size={17} /> Quick Restaurant Check-In
              </Link>
            )}
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stat-box">
            <strong>20 min</strong>
            <span>Avg. Kitchen Prep</span>
          </div>
          <div className="hero-stat-box">
            <strong>Free Delivery</strong>
            <span>On orders $35+</span>
          </div>
          <div className="hero-stat-box">
            <strong>COD & Online</strong>
            <span>Flexible Checkout</span>
          </div>
          <div className="hero-stat-box">
            <strong>Live Tracking</strong>
            <span>Pending to Delivered</span>
          </div>
        </div>
      </section>

      <section id="menu-catalog">
        <div className="toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="search"
              className="form-control"
              placeholder="Search dishes, ingredients, or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                background: 'var(--surface)',
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid var(--border)',
              }}
            >
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
              />
              Available Only
            </label>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <SlidersHorizontal size={16} color="var(--text-muted)" />
              <select
                className="form-control"
                style={{ width: 'auto', minWidth: 165 }}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort menu items"
              >
                <option value="featured">Featured First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        <div className="category-pills" role="tablist" aria-label="Food categories">
          <button
            type="button"
            className={`pill ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All Dishes
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              className={`pill ${selectedCategory === cat._id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat._id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading delicious dishes...
          </div>
        ) : foods.length === 0 ? (
          <div className="card card-pad" style={{ textAlign: 'center', padding: 48 }}>
            <h3 style={{ marginBottom: 8 }}>No dishes match your filter</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
              Try clearing your search keyword or switching categories.
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
                setAvailableOnly(false);
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="food-grid">
            {foods.map((food) => (
              <article key={food._id} className="card food-card">
                <Link to={`/menu/${food._id}`} className="food-img-wrap">
                  <img
                    src={food.image || '/images/foods/chicken-biryani.jpg'}
                    alt={food.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = '/images/foods/chicken-biryani.jpg';
                    }}
                  />
                  <div className="food-badge-top">
                    {food.category?.name && (
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.92)', color: 'var(--text)' }}>
                        {food.category.name}
                      </span>
                    )}
                    {!food.isAvailable && (
                      <span className="badge badge-unavailable">Out of Stock</span>
                    )}
                  </div>
                </Link>

                <div className="food-body">
                  <div className="food-title-row">
                    <Link to={`/menu/${food._id}`} className="food-title">
                      {food.name}
                    </Link>
                    <span className="food-price">${food.price.toFixed(2)}</span>
                  </div>

                  <p className="food-desc">{food.description}</p>

                  {food.tags?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
                      {food.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: '0.73rem',
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: 'var(--surface-alt)',
                            color: 'var(--text-muted)',
                            fontWeight: 600,
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="food-meta">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <Clock size={14} /> {food.prepTimeMinutes || 20} min
                    </span>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link to={`/menu/${food._id}`} className="btn btn-outline btn-sm">
                        Details
                      </Link>
                      {!isAdmin && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={!food.isAvailable}
                          onClick={() => handleQuickAdd(food)}
                        >
                          <ShoppingBag size={14} />
                          {food.isAvailable ? 'Add' : 'Unavailable'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

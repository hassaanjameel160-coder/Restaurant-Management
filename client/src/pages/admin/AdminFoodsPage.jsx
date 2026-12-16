import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';

const PRESET_IMAGES = [
  { label: 'Chicken Biryani', url: '/images/foods/chicken-biryani.jpg' },
  { label: 'Chicken Tikka', url: '/images/foods/chicken-tikka.jpg' },
  { label: 'Crispy Chicken Wings', url: '/images/foods/chicken-wings.jpg' },
  { label: 'Loaded Nachos', url: '/images/foods/nachos.jpg' },
  { label: 'Smash Burger', url: '/images/foods/smash-burger.jpg' },
  { label: 'Grilled Chicken Wrap', url: '/images/foods/chicken-wrap.jpg' },
  { label: 'Margherita Pizza', url: '/images/foods/margherita-pizza.jpg' },
  { label: 'Pepperoni Pizza', url: '/images/foods/pepperoni-pizza.jpg' },
  { label: 'Creamy Alfredo Pasta', url: '/images/foods/alfredo-pasta.jpg' },
  { label: 'Chocolate Cake', url: '/images/foods/chocolate-lava-cake.jpg' },
  { label: 'Mango Mint Sparkler', url: '/images/foods/mango-cooler.jpg' },
  { label: 'Cardamom Masala Chai', url: '/images/foods/masala-chai.jpg' },
];

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '/images/foods/chicken-biryani.jpg',
  prepTimeMinutes: 20,
  tags: '',
  isAvailable: true,
  isFeatured: false,
};

export default function AdminFoodsPage() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const { showToast } = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [foodsRes, catsRes] = await Promise.all([
        axiosClient.get('/foods'),
        axiosClient.get('/categories'),
      ]);
      setFoods(foodsRes.data.foods || []);
      setCategories(catsRes.data.categories || []);
    } catch {
      showToast('Failed to load menu items', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?._id || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (food) => {
    setEditingId(food._id);
    setForm({
      name: food.name,
      description: food.description,
      price: food.price,
      category: food.category?._id || '',
      image: food.image || '/images/foods/chicken-biryani.jpg',
      prepTimeMinutes: food.prepTimeMinutes || 20,
      tags: (food.tags || []).join(', '),
      isAvailable: food.isAvailable,
      isFeatured: food.isFeatured,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.category) {
      setFormError('Please select a category.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        prepTimeMinutes: Number(form.prepTimeMinutes) || 20,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (editingId) {
        const res = await axiosClient.put(`/foods/${editingId}`, payload);
        setFoods((prev) => prev.map((f) => (f._id === editingId ? res.data.food : f)));
        showToast('Food item updated');
      } else {
        const res = await axiosClient.post('/foods', payload);
        setFoods((prev) => [res.data.food, ...prev]);
        showToast('Food item added to menu');
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save food item.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (food) => {
    try {
      const res = await axiosClient.patch(`/foods/${food._id}/availability`, {
        isAvailable: !food.isAvailable,
      });
      setFoods((prev) => prev.map((f) => (f._id === food._id ? res.data.food : f)));
      showToast(res.data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update availability', 'error');
    }
  };

  const handleDelete = async (food) => {
    if (!window.confirm(`Delete "${food.name}" from the menu?`)) return;
    try {
      await axiosClient.delete(`/foods/${food._id}`);
      setFoods((prev) => prev.filter((f) => f._id !== food._id));
      showToast(`Deleted "${food.name}"`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete food item', 'error');
    }
  };

  const filtered = foods.filter((f) => {
    const matchCat = categoryFilter === 'all' || f.category?._id === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchSearch = !q || f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Manage Food Menu</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Add, edit, delete dishes and toggle real-time availability
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={17} /> Add Food Item
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="search"
            className="form-control"
            placeholder="Search menu items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 190 }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="card-pad">Loading food items...</div>
        ) : filtered.length === 0 ? (
          <div className="card-pad" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No food items found.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Prep</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((food) => (
                  <tr key={food._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={food.image || '/images/foods/chicken-biryani.jpg'}
                          alt={food.name}
                          style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8, background: 'var(--surface-alt)' }}
                          onError={(e) => {
                            e.currentTarget.src = '/images/foods/chicken-biryani.jpg';
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 700 }}>{food.name}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: 260, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {food.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{food.category?.name || 'Uncategorized'}</td>
                    <td style={{ fontWeight: 700 }}>${food.price.toFixed(2)}</td>
                    <td>{food.prepTimeMinutes || 20}m</td>
                    <td>
                      <button
                        type="button"
                        className={`badge ${food.isAvailable ? 'badge-available' : 'badge-unavailable'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => handleToggleAvailability(food)}
                        title="Click to toggle availability"
                      >
                        {food.isAvailable ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(food)}
                          aria-label={`Edit ${food.name}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(food)}
                          aria-label={`Delete ${food.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingId ? 'Edit Food Item' : 'Add New Food Item'}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {formError && <div className="alert alert-error">{formError}</div>}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Dish Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="form-control"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="form-control"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  rows={3}
                  className="form-control"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Prep Time (minutes)</label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    className="form-control"
                    value={form.prepTimeMinutes}
                    onChange={(e) => setForm({ ...form, prepTimeMinutes: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Spicy, Vegetarian, Popular"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Dish Image Preset or Custom URL</label>
                <select
                  className="form-control"
                  style={{ marginBottom: 8 }}
                  value={PRESET_IMAGES.some((p) => p.url === form.image) ? form.image : ''}
                  onChange={(e) => {
                    if (e.target.value) setForm({ ...form, image: e.target.value });
                  }}
                >
                  <option value="">Custom image URL</option>
                  {PRESET_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      Preset: {img.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  className="form-control"
                  placeholder="/images/foods/chicken-biryani.jpg or https://..."
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: 18, marginBottom: 18 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.9rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  />
                  Available for order
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.9rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured dish
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Food Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

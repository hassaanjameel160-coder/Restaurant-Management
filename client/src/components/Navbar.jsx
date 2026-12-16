import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  ShoppingBag,
  User,
  LogOut,
  ShieldCheck,
  ClipboardList,
  MapPinCheck,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon">
            <UtensilsCrossed size={20} />
          </span>
          <span>Spice Haven</span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end className="nav-link" onClick={() => setMenuOpen(false)}>
            Menu
          </NavLink>

          {isAuthenticated && !isAdmin && (
            <>
              <NavLink to="/orders" className="nav-link" onClick={() => setMenuOpen(false)}>
                <ClipboardList size={16} /> My Orders
              </NavLink>
              <NavLink to="/check-in" className="nav-link" onClick={() => setMenuOpen(false)}>
                <MapPinCheck size={16} /> Check-In
              </NavLink>
              <NavLink to="/profile" className="nav-link" onClick={() => setMenuOpen(false)}>
                <User size={16} /> Profile
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink to="/admin" className="nav-link" onClick={() => setMenuOpen(false)}>
              <ShieldCheck size={16} /> Admin Dashboard
            </NavLink>
          )}

          {!isAuthenticated && (
            <>
              <NavLink to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>
                Login
              </NavLink>
              <NavLink to="/register" className="nav-link" onClick={() => setMenuOpen(false)}>
                Register
              </NavLink>
              <NavLink to="/admin/login" className="nav-link" onClick={() => setMenuOpen(false)}>
                <ShieldCheck size={16} /> Admin
              </NavLink>
            </>
          )}
        </nav>

        <div className="nav-actions">
          {!isAdmin && (
            <Link to="/cart" className="cart-btn" onClick={() => setMenuOpen(false)}>
              <ShoppingBag size={18} />
              <span>Cart</span>
              {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
            </Link>
          )}

          {isAuthenticated && (
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout} title={`Logged in as ${user?.name}`}>
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          )}

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}

import { Link } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAdmin } = useAuth();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <UtensilsCrossed size={17} color="var(--primary)" />
          <span>Spice Haven</span>
          <span className="footer-sep">•</span>
          <span>By Hassaan</span>
        </div>

        <div className="footer-links">
          <Link to="/">Menu</Link>
          {!isAdmin && <Link to="/cart">Cart</Link>}
          {!isAdmin && <Link to="/check-in">Check-In</Link>}
          
        </div>
      </div>
    </footer>
  );
}

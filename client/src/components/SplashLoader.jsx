import { useEffect, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

export default function SplashLoader() {
  const [fading, setFading] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 1100);
    const hideTimer = setTimeout(() => setVisible(false), 1500);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`splash-loader ${fading ? 'splash-loader--fade' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Spice Haven"
    >
      <div className="splash-card">
        <div className="splash-emblem">
          <UtensilsCrossed size={34} strokeWidth={2.2} />
        </div>
        <h1 className="splash-title">Spice Haven</h1>
        <p className="splash-subtitle">Artisan Kitchen &amp; Fresh Ordering</p>
        <div className="splash-bar" aria-hidden="true">
          <div className="splash-bar-fill" />
        </div>
        <span className="splash-status">Preparing your menu...</span>
      </div>
    </div>
  );
}

import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Utensils,
  Tags,
  Users,
  MapPinCheck,
} from 'lucide-react';

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-title">Admin Console</div>
        <NavLink to="/admin" end className="admin-nav-item">
          <LayoutDashboard size={17} /> Dashboard
        </NavLink>
        <NavLink to="/admin/orders" className="admin-nav-item">
          <ClipboardList size={17} /> Orders
        </NavLink>
        <NavLink to="/admin/foods" className="admin-nav-item">
          <Utensils size={17} /> Food Menu
        </NavLink>
        <NavLink to="/admin/categories" className="admin-nav-item">
          <Tags size={17} /> Categories
        </NavLink>
        <NavLink to="/admin/customers" className="admin-nav-item">
          <Users size={17} /> Customers
        </NavLink>
        <NavLink to="/admin/check-ins" className="admin-nav-item">
          <MapPinCheck size={17} /> Check-Ins
        </NavLink>
      </aside>

      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  );
}

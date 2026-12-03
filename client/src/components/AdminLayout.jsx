
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

function AdminLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `admin-nav-link ${isActive ? 'active' : ''}`;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-icon">📚</span>
          <div>
            <strong>Campus Library</strong>
            <small>LIBRARY MANAGEMENT</small>
          </div>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'L'}
          </div>
          <div>
            <strong>{user?.name || 'Librarian'}</strong>
            <small>Librarian</small>
          </div>
        </div>

        <p className="admin-menu-label">WORKSPACE</p>

        <nav className="admin-navigation">
          <NavLink to="/admin" end className={navClass}>
            <span>▦</span> Dashboard
          </NavLink>

          <NavLink to="/admin/borrow-requests" className={navClass}>
            <span>⇄</span> Borrow Requests
          </NavLink>

          <NavLink to="/admin/bookings" className={navClass}>
            <span>▣</span> Space Bookings
          </NavLink>
        </nav>

        <div className="admin-sidebar-bottom">
          <NavLink to="/" className="admin-nav-link">
            <span>↗</span> View Public Library
          </NavLink>

          <button className="admin-logout" onClick={handleLogout}>
            <span>⇥</span> Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">LIBRARY PORTAL</span>
            <h2>Librarian Workspace</h2>
          </div>
          <span className="admin-role-badge">LIBRARIAN</span>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;

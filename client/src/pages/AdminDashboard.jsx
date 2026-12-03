
import { Link } from 'react-router-dom';

function AdminDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">LIBRARY OVERVIEW</span>
          <h1>Welcome back, {user?.name || 'Librarian'}!</h1>
          <p>
            Manage library borrowing activities and study-space
            reservations from one place.
          </p>
        </div>

        <div className="dashboard-welcome-icon">📚</div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Choose an activity to manage.</p>
          </div>
        </div>

        <div className="dashboard-actions">
          <Link to="/admin/borrow-requests" className="dashboard-action-card">
            <span className="action-icon">📖</span>
            <div>
              <h3>Borrow Requests</h3>
              <p>Review and manage book borrowing requests.</p>
            </div>
            <span className="action-arrow">→</span>
          </Link>

          <Link to="/admin/bookings" className="dashboard-action-card">
            <span className="action-icon">📅</span>
            <div>
              <h3>Study-Space Bookings</h3>
              <p>View and manage study-space reservations.</p>
            </div>
            <span className="action-arrow">→</span>
          </Link>
        </div>
      </section>

      <section className="dashboard-info">
        <span>💡</span>
        <div>
          <h3>Library Management Tip</h3>
          <p>
            Regularly review pending borrow requests and study-space
            reservations to keep library services running smoothly.
          </p>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;

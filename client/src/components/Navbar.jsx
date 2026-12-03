
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function Navbar() {
  const { readingList } = useReadingList();
  const location = useLocation();
  const navigate = useNavigate();

  const token = localStorage.getItem('access_token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  // The librarian has a separate sidebar layout.
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <header className="site-header">
      <nav className="site-navbar">
        <Link to="/" className="site-brand">
          <span className="site-brand-icon">📚</span>
          <span>
            <strong>Campus Library</strong>
            <small>Knowledge. Discovery. Growth.</small>
          </span>
        </Link>

        <div className="site-nav-links">
          <Link to="/">Home</Link>
          <Link to="/">Explore Books</Link>

          {token && user?.role === 'PATRON' && (
            <>
              <Link to="/my-library">My Library</Link>
              <Link to="/reading-list">
                Reading List ({readingList.length})
              </Link>
              <Link to="/spaces/booking">Study Spaces</Link>
            </>
          )}
        </div>

        <div className="site-nav-actions">
          {!token ? (
            <>
              <Link to="/login" className="nav-login">
                Sign In
              </Link>
              <Link to="/register" className="nav-register">
                Join the Library
              </Link>
            </>
          ) : user?.role === 'LIBRARIAN' ? (
            <>
              <Link to="/admin" className="nav-register">
                Librarian Dashboard
              </Link>
              <button onClick={handleLogout} className="nav-logout">
                Sign Out
              </button>
            </>
          ) : (
            <>
              <span className="nav-welcome">
                Hi, {user?.name?.split(' ')[0] || 'Reader'}
              </span>
              <button onClick={handleLogout} className="nav-logout">
                Sign Out
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;

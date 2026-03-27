import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/categories" className="navbar-brand">
          <span className="brand-icon">✨</span>
          <span className="brand-text">Lookma</span>
        </Link>

        <div className="navbar-links">
          <Link
            to="/categories"
            className={`nav-link ${location.pathname === '/categories' ? 'active' : ''}`}
          >
            🎨 Explore
          </Link>

          {user.subscription_plan === 'free' && (
            <Link
              to="/subscription"
              className={`nav-link nav-upgrade ${location.pathname === '/subscription' ? 'active' : ''}`}
            >
              ⚡ Upgrade
            </Link>
          )}

          {user.role === 'admin' && (
            <Link
              to="/admin"
              className={`nav-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
            >
              🛠️ Admin
            </Link>
          )}
        </div>

        <div className="navbar-user">
          <div className="user-avatar">
            {user.photo_url ? (
              <img src={user.photo_url} alt={user.nickname || user.display_name} />
            ) : (
              <span>{(user.nickname || user.display_name || 'U')[0].toUpperCase()}</span>
            )}
          </div>
          <span className="user-name">{user.nickname || user.display_name || 'User'}</span>
          {user.subscription_plan !== 'free' && (
            <span className="badge badge-premium" style={{ fontSize: '0.65rem' }}>PRO</span>
          )}
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

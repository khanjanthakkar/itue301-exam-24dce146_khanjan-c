import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const cls = (path) => (pathname === path ? 'active' : '');

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">📦</span>
          <div>Swift<span>Parcel</span></div>
        </Link>

        {token && (
          <>
            <nav className="nav-links">
              {role === 'agent' ? (
                <Link to="/agent" className={cls('/agent')}>Agent Panel</Link>
              ) : (
                <>
                  <Link to="/book" className={cls('/book')}>Book Parcel</Link>
                  <Link to="/my-parcels" className={cls('/my-parcels')}>My Parcels</Link>
                </>
              )}
            </nav>
            <div className="nav-user">
              <span className="avatar">{customer?.name?.charAt(0)}</span>
              <div className="user-meta">
                <span>{customer?.name}</span>
                <span className="role-tag">{role}</span>
              </div>
              <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

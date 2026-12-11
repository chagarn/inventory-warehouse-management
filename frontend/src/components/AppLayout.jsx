import { NavLink, Outlet, useNavigate } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/dashboard', icon: '▦', label: 'Dashboard' },
  { to: '/products', icon: '□', label: 'Products' },
  { to: '/inventory', icon: '▤', label: 'Inventory' },
  { to: '/movements', icon: '⇄', label: 'Stock movements' },
];

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}');
  } catch {
    return {};
  }
}

export default function AppLayout() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const displayName = user.fullName || user.username || 'User';
  const avatarInitial = displayName.slice(0, 1).toUpperCase();
  const role = user.role || 'user';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">W</span>
          <span>
            WAREHOUSE
            <span className="brand-sub">MANAGEMENT</span>
          </span>
        </div>

        <div className="nav-caption">WORKSPACE</div>

        <nav className="side-nav">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}

          {/* แสดงเมนู Users เฉพาะ Admin */}
          {user.role === 'admin' && (
            <NavLink
              to="/users"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">♙</span>
              Users
            </NavLink>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-mini">
            <div className="avatar">{avatarInitial}</div>
            <div className="user-mini-info">
              <strong>{displayName}</strong>
              <span>{role}</span>
            </div>
          </div>

          <button type="button" className="logout-button" onClick={handleLogout}>
            ↪ <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> Inventory system
          </div>

          <div className="top-user">
            <span className="status-dot" />
            {displayName}
            <span className="role-pill">{role}</span>
          </div>
        </header>

        <div className="page-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
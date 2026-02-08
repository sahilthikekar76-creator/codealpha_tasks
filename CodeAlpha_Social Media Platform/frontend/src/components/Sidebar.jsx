import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Sidebar.css';

function Sidebar({ onCreateClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo" onClick={() => navigate('/')}>
        <span className="sidebar-logo-text">Instak</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <SidebarItem
          active={isActive('/')}
          label="Home"
          onClick={() => navigate('/')}
          icon={
            <path d="M9.005 16.545a2.997 2.997 0 0 1 2.997-2.997A2.997 2.997 0 0 1 15 16.545V22h7V11.543L12 2 2 11.543V22h7.005Z" />
          }
        />

        <SidebarItem
          active={isActive('/search')}
          label="Search"
          onClick={() => navigate('/search')}
          icon={
            <>
              <path d="M19 10.5A8.5 8.5 0 1 1 10.5 2a8.5 8.5 0 0 1 8.5 8.5Z" />
              <line x1="16.511" y1="16.511" x2="22" y2="22" />
            </>
          }
        />

        <SidebarItem
          label="Create"
          onClick={onCreateClick}
          icon={
            <>
              <path d="M2 12v3.45c0 2.849.698 4.005 1.606 4.944.94.909 2.098 1.608 4.946 1.608h6.896c2.848 0 4.006-.7 4.946-1.608C21.302 19.455 22 18.3 22 15.45V8.552c0-2.849-.698-4.006-1.606-4.945C19.454 2.7 18.296 2 15.448 2H8.552c-2.848 0-4.006.699-4.946 1.607C2.698 4.547 2 5.703 2 8.552Z" />
              <line x1="6.545" y1="12.001" x2="17.455" y2="12.001" />
              <line x1="12.003" y1="6.545" x2="12.003" y2="17.455" />
            </>
          }
        />

        {user && (
          <SidebarItem
            active={isActive(`/profile/${user.username}`)}
            label="Profile"
            onClick={() => navigate(`/profile/${user.username}`)}
            icon={
              <>
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="10" r="3" />
                <path d="M6.168 18.849A4 4 0 0 1 10 16h4a4 4 0 0 1 3.834 2.855" />
              </>
            }
          />
        )}
      </nav>

      {/* Theme Toggle */}
      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
        {isDark ? <SunIcon /> : <MoonIcon />}
        <span>{isDark ? 'Light' : 'Dark'}</span>
      </button>
    </aside>
  );
}

/* --------------------
   Reusable Item
-------------------- */
function SidebarItem({ label, icon, onClick, active }) {
  return (
    <button
      className={`sidebar-item ${active ? 'active' : ''}`}
      onClick={onClick}
    >
      <svg
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
        width="24"
        height="24"
      >
        {icon}
      </svg>
      <span>{label}</span>
    </button>
  );
}

/* --------------------
   Icons
-------------------- */
function SunIcon() {
  return (
    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export default Sidebar;
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const links = ['Home', 'Services', 'Pricing', 'Tracking', 'Quotations', 'Bookings', 'Documents'];

export default function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const name = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.email || 'User';
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((p: string) => p[0]).join('').toUpperCase();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onPointer = (e: MouseEvent) => {
      if (!userRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleLogout = async () => {
    await logout().catch(console.error);
    setMenuOpen(false);
    setDrawerOpen(false);
    navigate('/');
  };

  const navLinks = links.map((label) => (
    <NavLink
      key={label}
      to={label === 'Home' ? '/' : `/${label.toLowerCase()}`}
      end={label === 'Home'}
      className={({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link')}
    >
      {label}
    </NavLink>
  ));

  const accountLinks = (
    <>
      <Link to="/dashboard">Dashboard</Link>
      <Link to="/quotations/new">Request Quotation</Link>
      <button type="button" onClick={handleLogout}>Log out</button>
    </>
  );

  const authButtons = (
    <>
      <Link to="/signup" className="nav-button">Sign Up</Link>
      <Link to="/login" className="nav-button">Sign in</Link>
    </>
  );

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__brand">
        <img src="/logo.png" alt="Shipora" className="footer-logo-img" />
          Shipora
        </Link>

        <nav className="navbar__links">{navLinks}</nav>

        <div className="navbar__actions">
          {isLoading ? null : isAuthenticated ? (
            <div className="navbar__user" ref={userRef}>
              <button type="button" className="navbar__pill" aria-expanded={menuOpen} aria-label="Account menu" onClick={() => setMenuOpen((v) => !v)}>
                <span className="navbar__avatar">{initials}</span>
                <span className="navbar__name">{name}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {menuOpen && <div className="navbar__dropdown">{accountLinks}</div>}
            </div>
          ) : (
            <div className="navbar__auth">{authButtons}</div>
          )}
          <button type="button" className="navbar__burger" aria-expanded={drawerOpen} aria-label="Toggle navigation" onClick={() => setDrawerOpen((v) => !v)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d={drawerOpen ? 'M6 6l12 12M18 6 6 18' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div className="navbar__drawer">
          {navLinks}
          <div className="navbar__drawer-account">{!isLoading && (isAuthenticated ? accountLinks : authButtons)}</div>
        </div>
      )}
    </header>
  );
}
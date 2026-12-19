import { useState } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';

export default function Navbar() {
  const { isAuthenticated, logout, getDashboardPath } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

  const navLinkClass = (path) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      isActive(path)
        ? 'text-[#061e47] border-[#2b6ad0]'
        : 'text-[#1f4591]/80 border-transparent hover:text-[#061e47] hover:border-[#68a4f1]/60'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#061e47]/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <Link to="/" className="whitespace-nowrap shrink-0" aria-label="Node-Connect Home">
          <Logo />
        </Link>

        {/* Zone 2: Clean single-line links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          <Link to="/" className={navLinkClass('/')}>
            Home
          </Link>
          <Link to="/community" className={navLinkClass('/community')}>
            Community
          </Link>
          {isAuthenticated ? (
            <>
              <Link to={getDashboardPath()} className={navLinkClass(getDashboardPath())}>
                Dashboard
              </Link>
              <Link to="/profile" className={navLinkClass('/profile')}>
                Profile
              </Link>
            </>
          ) : (
            <Link to="/login" className={navLinkClass('/login')}>
              Login
            </Link>
          )}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="whitespace-nowrap shrink-0 px-4 py-2 text-sm font-semibold text-white bg-[#061e47] hover:bg-[#1f4591] rounded-lg transition-colors"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/register"
              className="whitespace-nowrap shrink-0 px-4 py-2 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] rounded-lg transition-colors"
            >
              Register
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="md:hidden p-2 rounded-lg text-[#061e47] hover:bg-[#eaf2fd] transition-colors"
        >
          {menuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-[#061e47]/10 bg-white px-5 py-4 flex flex-col gap-3"
        >
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="py-2 text-sm font-medium text-[#061e47]"
          >
            Home
          </Link>
          <Link
            to="/community"
            onClick={() => setMenuOpen(false)}
            className="py-2 text-sm font-medium text-[#061e47]"
          >
            Community
          </Link>
          {isAuthenticated ? (
            <>
              <Link
                to={getDashboardPath()}
                onClick={() => setMenuOpen(false)}
                className="py-2 text-sm font-medium text-[#061e47]"
              >
                Dashboard
              </Link>
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="py-2 text-sm font-medium text-[#061e47]"
              >
                Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#061e47] rounded-lg text-center"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="py-2 text-sm font-medium text-[#061e47]"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="mt-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#2b6ad0] rounded-lg text-center"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}

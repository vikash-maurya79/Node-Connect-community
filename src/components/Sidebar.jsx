import { FiGrid, FiLogOut, FiMessageSquare, FiUser } from 'react-icons/fi';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { formatRoleLabel, getInitials } from '../utils/formatters.js';
import Logo from './Logo.jsx';

export default function Sidebar() {
  const { user, logout, getDashboardPath } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const dashboardPath = getDashboardPath();

  const links = [
    { to: dashboardPath, label: 'Dashboard', icon: FiGrid },
    { to: '/community', label: 'Community', icon: FiMessageSquare },
    { to: '/profile', label: 'Profile', icon: FiUser },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-[#061e47] text-white min-h-screen sticky top-0 h-screen">
      <div className="px-6 h-16 flex items-center border-b border-white/10">
        <Link to="/" aria-label="Node-Connect Home">
          <Logo variant="light" />
        </Link>
      </div>

      <nav aria-label="Dashboard" className="flex-1 px-4 py-6 flex flex-col gap-1.5">
        {links.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#2b6ad0] text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-5 border-t border-white/10">
        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="w-9 h-9 rounded-lg bg-[#2b6ad0] text-white flex items-center justify-center text-xs font-semibold shrink-0">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white truncate">{user?.name}</div>
            <div className="text-xs text-[#68a4f1]">{formatRoleLabel(user?.role)}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white/85 bg-white/10 hover:bg-white/15 rounded-lg transition-colors"
        >
          <FiLogOut className="w-4 h-4" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

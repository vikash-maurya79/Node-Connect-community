import { useEffect, useState } from 'react';
import { FiCalendar, FiLogOut, FiMail, FiUser } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { formatRoleLabel, formatShortDate, getInitials } from '../utils/formatters.js';

export default function Profile() {
  const { user, logout, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, upcoming: 0, completed: 0 });

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const res = await api.get('/interviews/my-interviews');
        if (active) {
          setStats({
            total: res.data?.interviews?.length || 0,
            upcoming: res.data?.upcoming?.length || 0,
            completed: res.data?.previous?.length || 0,
          });
        }
      } catch {
        // Keep zero defaults
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex bg-[#f4f8fe]">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <div className="lg:hidden">
          <Navbar />
        </div>

        <main className="flex-1 max-w-4xl w-full mx-auto px-5 sm:px-8 py-8 space-y-6">
          <div className="pb-6 border-b border-[#061e47]/10">
            <p className="text-xs font-semibold text-[#2b6ad0] mb-1">Account</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#061e47]">
              Profile
            </h1>
          </div>

          <section className="rounded-2xl bg-white border border-[#061e47]/10 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#061e47]/10">
              <div className="w-16 h-16 rounded-2xl bg-[#061e47] text-white text-xl font-bold flex items-center justify-center shrink-0">
                {getInitials(user?.name)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#061e47]">{user?.name}</h2>
                <p className="text-sm text-[#2b6ad0] font-medium mt-0.5">
                  {formatRoleLabel(user?.role)}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 py-6 border-b border-[#061e47]/10 text-sm">
              <div className="flex items-start gap-3">
                <FiUser className="w-4 h-4 text-[#2b6ad0] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#1f4591]/70">Full Name</dt>
                  <dd className="font-semibold text-[#061e47] mt-0.5">{user?.name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiMail className="w-4 h-4 text-[#2b6ad0] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#1f4591]/70">Email Address</dt>
                  <dd className="font-semibold text-[#061e47] mt-0.5 break-all">{user?.email}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiCalendar className="w-4 h-4 text-[#2b6ad0] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-[#1f4591]/70">Member Since</dt>
                  <dd className="font-semibold text-[#061e47] mt-0.5 tabular-nums">
                    {formatShortDate(user?.createdAt) || 'Active'}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="grid grid-cols-3 gap-4 py-6 border-b border-[#061e47]/10 text-center">
              <div>
                <div className="text-2xl font-bold font-mono text-[#061e47] tabular-nums">
                  {stats.total}
                </div>
                <div className="text-xs text-[#1f4591]/75 mt-1">Total Interviews</div>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono text-[#2b6ad0] tabular-nums">
                  {stats.upcoming}
                </div>
                <div className="text-xs text-[#1f4591]/75 mt-1">Upcoming</div>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono text-[#1f4591] tabular-nums">
                  {stats.completed}
                </div>
                <div className="text-xs text-[#1f4591]/75 mt-1">Completed</div>
              </div>
            </div>

            <div className="pt-6 flex flex-wrap items-center justify-between gap-3">
              <Link
                to={getDashboardPath()}
                className="px-4 py-2 text-sm font-semibold text-[#1f4591] bg-[#f4f8fe] hover:bg-[#eaf2fd] rounded-xl transition-colors"
              >
                Go to Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#061e47] hover:bg-[#1f4591] rounded-xl transition-colors"
              >
                <FiLogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

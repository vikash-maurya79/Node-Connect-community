import { useEffect, useState } from 'react';
import { FiArrowRight, FiCalendar, FiClock, FiLogIn, FiMessageSquare, FiUser } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import {
  extractRoomIdFromInput,
  formatDateTime,
  formatRoleLabel,
  formatShortDate,
} from '../utils/formatters.js';

export default function IntervieweeDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [upcoming, setUpcoming] = useState([]);
  const [previous, setPrevious] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [roomInput, setRoomInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchData() {
      setLoading(true);
      try {
        const [interviewsRes, postsRes] = await Promise.all([
          api.get('/interviews/my-interviews'),
          api.get('/community/posts'),
        ]);
        if (active) {
          setUpcoming(interviewsRes.data?.upcoming || []);
          setPrevious(interviewsRes.data?.previous || []);
          setPosts((postsRes.data?.posts || []).slice(0, 3));
        }
      } catch {
        // Keep clean empty state
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const handleJoin = async (e) => {
    e.preventDefault();
    setJoinError('');
    const roomId = extractRoomIdFromInput(roomInput);
    if (!roomId) {
      setJoinError('Please enter an interview Room ID or paste an invitation link.');
      return;
    }

    setJoining(true);
    try {
      await api.post('/interviews/join', { roomId });
      navigate(`/interview/${roomId}`);
    } catch (err) {
      setJoinError(getErrorMessage(err, 'Unable to join interview room.'));
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f4f8fe]">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <div className="lg:hidden">
          <Navbar />
        </div>

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 space-y-8">
          {/* Header Welcome */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#061e47]/10">
            <div>
              <p className="text-xs font-medium text-[#2b6ad0] mb-1">Interviewee Dashboard</p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#061e47]">
                Welcome, {user?.name}
              </h1>
              <p className="mt-1 text-sm text-[#1f4591]/80">
                Join an upcoming interview room or review shared experiences from the community.
              </p>
            </div>
            <Link
              to="/community"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#1f4591] bg-white hover:bg-[#eaf2fd] border border-[#2b6ad0]/25 rounded-xl transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <FiMessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Open Community</span>
            </Link>
          </div>

          {/* Join Interview Card */}
          <section className="rounded-2xl bg-gradient-to-r from-[#061e47] to-[#1f4591] p-6 sm:p-7 text-white">
            <div className="max-w-2xl">
              <h2 className="text-lg font-bold tracking-tight">Join an Interview Room</h2>
              <p className="mt-1 text-sm text-white/80">
                Enter the Room ID shared by your interviewer (for example, NC-4K8P2M) or paste the full invitation link.
              </p>

              <form onSubmit={handleJoin} className="mt-5 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value)}
                  placeholder="Enter Room ID or invitation link"
                  aria-label="Interview Room ID or invitation link"
                  className="flex-1 px-4 py-2.5 text-sm rounded-xl bg-white text-[#061e47] placeholder:text-[#1f4591]/45 focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
                />
                <button
                  type="submit"
                  disabled={joining}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#061e47] bg-[#68a4f1] hover:bg-white rounded-xl transition-colors whitespace-nowrap"
                >
                  <FiLogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{joining ? 'Joining…' : 'Join Interview'}</span>
                </button>
              </form>

              {joinError && (
                <p role="alert" className="mt-3 text-xs text-red-200">
                  {joinError}
                </p>
              )}
            </div>
          </section>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Upcoming Interviews */}
              <section className="rounded-2xl bg-white border border-[#061e47]/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-[#061e47] flex items-center gap-2">
                    <FiCalendar className="w-4 h-4 text-[#2b6ad0]" aria-hidden="true" />
                    <span>Upcoming Interviews</span>
                  </h2>
                  <span className="text-xs font-mono text-[#1f4591]/70 tabular-nums">
                    {upcoming.length} scheduled
                  </span>
                </div>

                {loading ? (
                  <p className="text-sm text-[#1f4591]/70 py-4">Loading interviews…</p>
                ) : upcoming.length === 0 ? (
                  <p className="text-sm text-[#1f4591]/70 py-4">
                    No upcoming interviews yet. Join a room above with an invitation code from your interviewer.
                  </p>
                ) : (
                  <div className="divide-y divide-[#061e47]/10">
                    {upcoming.map((item) => (
                      <div
                        key={item._id}
                        className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#061e47] truncate">
                            {item.title}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#1f4591]/75">
                            <span className="font-mono text-[#2b6ad0]">{item.roomId}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span>{item.interviewer?.name || 'Interviewer'}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span className="tabular-nums">{formatDateTime(item.scheduledAt)}</span>
                          </div>
                        </div>
                        <Link
                          to={`/interview/${item.roomId}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
                        >
                          <span>Enter Room</span>
                          <FiArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Recent Interview History */}
              <section className="rounded-2xl bg-white border border-[#061e47]/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-[#061e47] flex items-center gap-2">
                    <FiClock className="w-4 h-4 text-[#2b6ad0]" aria-hidden="true" />
                    <span>Recent Interview History</span>
                  </h2>
                  <span className="text-xs font-mono text-[#1f4591]/70 tabular-nums">
                    {previous.length} completed
                  </span>
                </div>

                {previous.length === 0 ? (
                  <p className="text-sm text-[#1f4591]/70 py-4">
                    Completed interviews will appear here for quick reference.
                  </p>
                ) : (
                  <div className="divide-y divide-[#061e47]/10">
                    {previous.map((item) => (
                      <div key={item._id} className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#061e47] truncate">{item.title}</h3>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#1f4591]/70">
                            <span className="font-mono">{item.roomId}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span>{item.interviewer?.name || 'Interviewer'}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span className="tabular-nums">{formatShortDate(item.scheduledAt)}</span>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-[#1f4591]/70 whitespace-nowrap">
                          Completed
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right Column: Profile & Community */}
            <div className="space-y-6">
              <section className="rounded-2xl bg-white border border-[#061e47]/10 p-6">
                <h2 className="text-base font-bold text-[#061e47] flex items-center gap-2 mb-4">
                  <FiUser className="w-4 h-4 text-[#2b6ad0]" aria-hidden="true" />
                  <span>Profile</span>
                </h2>
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-[#1f4591]/70">Full Name</dt>
                    <dd className="font-semibold text-[#061e47]">{user?.name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1f4591]/70">Email</dt>
                    <dd className="text-[#061e47] break-all">{user?.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1f4591]/70">Role</dt>
                    <dd className="font-medium text-[#2b6ad0]">{formatRoleLabel(user?.role)}</dd>
                  </div>
                </dl>
                <Link
                  to="/profile"
                  className="mt-5 block text-center px-4 py-2 text-xs font-semibold text-[#1f4591] bg-[#f4f8fe] hover:bg-[#eaf2fd] rounded-lg transition-colors"
                >
                  View Profile
                </Link>
              </section>

              <section className="rounded-2xl bg-white border border-[#061e47]/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-[#061e47]">Community Highlights</h2>
                  <Link to="/community" className="text-xs font-semibold text-[#2b6ad0] hover:underline">
                    View all
                  </Link>
                </div>
                <div className="divide-y divide-[#061e47]/10">
                  {posts.map((post) => (
                    <Link
                      key={post._id}
                      to="/community"
                      className="block py-3 first:pt-0 last:pb-0 hover:opacity-80 transition-opacity"
                    >
                      <p className="text-sm font-semibold text-[#061e47] leading-snug">
                        {post.title}
                      </p>
                      <p className="mt-1 text-xs text-[#1f4591]/75">
                        {post.companyName} &middot; {post.authorName} &middot; {post.difficulty}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

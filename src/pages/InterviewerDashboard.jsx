import { useEffect, useState } from 'react';
import {
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiClock,
  FiCopy,
  FiLink,
  FiPlus,
  FiUser,
  FiX,
} from 'react-icons/fi';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import {
  buildInviteLink,
  formatDateTime,
  formatRoleLabel,
  formatShortDate,
} from '../utils/formatters.js';

export default function InterviewerDashboard() {
  const { user } = useAuth();

  const [upcoming, setUpcoming] = useState([]);
  const [previous, setPrevious] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('Technical Interview');
  const [topic, setTopic] = useState('MERN Stack & JavaScript');
  const [scheduledAt, setScheduledAt] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createdRoom, setCreatedRoom] = useState(null);
  const [copiedId, setCopiedId] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [interviewsRes, postsRes] = await Promise.all([
        api.get('/interviews/my-interviews'),
        api.get('/community/posts'),
      ]);
      setUpcoming(interviewsRes.data?.upcoming || []);
      setPrevious(interviewsRes.data?.previous || []);
      setPosts((postsRes.data?.posts || []).slice(0, 3));
    } catch {
      // Keep clean empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateInterview = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreating(true);
    try {
      const res = await api.post('/interviews/create', {
        title: title.trim() || 'Technical Interview',
        topic: topic.trim() || 'Full-Stack Development',
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
      });
      const created = res.data?.interview;
      if (created) {
        setCreatedRoom(created);
        setUpcoming((prev) => [created, ...prev]);
        setShowCreateForm(false);
        setScheduledAt('');
      }
    } catch (err) {
      setCreateError(getErrorMessage(err, 'Unable to create interview room.'));
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // Fallback ignored gracefully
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
              <p className="text-xs font-medium text-[#2b6ad0] mb-1">Interviewer Dashboard</p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#061e47]">
                Welcome, {user?.name}
              </h1>
              <p className="mt-1 text-sm text-[#1f4591]/80">
                Create interview rooms, share invitation links, and manage scheduled sessions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] rounded-xl transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              {showCreateForm ? (
                <>
                  <FiX className="w-4 h-4" aria-hidden="true" />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <FiPlus className="w-4 h-4" aria-hidden="true" />
                  <span>Create Interview</span>
                </>
              )}
            </button>
          </div>

          {/* Create Interview Form */}
          {showCreateForm && (
            <section className="rounded-2xl bg-white border border-[#2b6ad0]/30 p-6">
              <h2 className="text-base font-bold text-[#061e47] mb-4">
                Generate a New Interview Room
              </h2>
              {createError && (
                <div role="alert" className="mb-4 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                  {createError}
                </div>
              )}
              <form onSubmit={handleCreateInterview} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label htmlFor="int-title" className="block text-xs font-medium text-[#061e47] mb-1.5">
                    Interview Title
                  </label>
                  <input
                    id="int-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Frontend Developer Round 1"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
                  />
                </div>
                <div>
                  <label htmlFor="int-topic" className="block text-xs font-medium text-[#061e47] mb-1.5">
                    Technology / Topic
                  </label>
                  <input
                    id="int-topic"
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="React, Node.js, MongoDB"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
                  />
                </div>
                <div>
                  <label htmlFor="int-schedule" className="block text-xs font-medium text-[#061e47] mb-1.5">
                    Scheduled Time (optional)
                  </label>
                  <input
                    id="int-schedule"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
                  />
                </div>
                <div className="md:col-span-3 flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 py-2 text-sm font-medium text-[#1f4591] hover:bg-[#eaf2fd] rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] disabled:opacity-60 rounded-lg transition-colors"
                  >
                    {creating ? 'Generating Room…' : 'Generate Room ID'}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Newly Created Shareable Invite Banner */}
          {createdRoom && (
            <section className="rounded-2xl bg-gradient-to-r from-[#061e47] to-[#1f4591] text-white p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#68a4f1]">Interview Room Ready</p>
                  <h2 className="text-lg font-bold mt-0.5">{createdRoom.title}</h2>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm bg-white/15 px-3 py-1.5 rounded-lg">
                      {createdRoom.roomId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(createdRoom.roomId, 'new-id')}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#68a4f1] hover:text-white"
                    >
                      {copiedId === 'new-id' ? <FiCheck className="w-3.5 h-3.5" /> : <FiCopy className="w-3.5 h-3.5" />}
                      <span>{copiedId === 'new-id' ? 'Copied ID' : 'Copy Room ID'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(buildInviteLink(createdRoom.roomId), 'new-link')}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#68a4f1] hover:text-white"
                    >
                      {copiedId === 'new-link' ? <FiCheck className="w-3.5 h-3.5" /> : <FiLink className="w-3.5 h-3.5" />}
                      <span>{copiedId === 'new-link' ? 'Copied Link' : 'Copy Invite Link'}</span>
                    </button>
                  </div>
                </div>
                <Link
                  to={`/interview/${createdRoom.roomId}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#061e47] bg-[#68a4f1] hover:bg-white rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Enter Room</span>
                  <FiArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </section>
          )}

          {/* Main Dashboard Grid */}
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
                    {upcoming.length} active
                  </span>
                </div>

                {loading ? (
                  <p className="text-sm text-[#1f4591]/70 py-4">Loading interviews…</p>
                ) : upcoming.length === 0 ? (
                  <p className="text-sm text-[#1f4591]/70 py-4">
                    You have no upcoming interview rooms yet. Click Create Interview to generate a room ID and invite link.
                  </p>
                ) : (
                  <div className="divide-y divide-[#061e47]/10">
                    {upcoming.map((item) => {
                      const inviteUrl = buildInviteLink(item.roomId);
                      return (
                        <div
                          key={item._id}
                          className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-[#061e47] truncate">
                              {item.title}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#1f4591]/75">
                              <span className="font-mono font-medium text-[#2b6ad0]">{item.roomId}</span>
                              <span aria-hidden="true">&middot;</span>
                              <span>{item.topic}</span>
                              <span aria-hidden="true">&middot;</span>
                              <span className="tabular-nums">{formatDateTime(item.scheduledAt)}</span>
                              {item.interviewee?.name && (
                                <>
                                  <span aria-hidden="true">&middot;</span>
                                  <span>{item.interviewee.name}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopy(inviteUrl, item._id)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1f4591] bg-[#f4f8fe] hover:bg-[#eaf2fd] rounded-lg transition-colors whitespace-nowrap"
                            >
                              {copiedId === item._id ? (
                                <FiCheck className="w-3.5 h-3.5 text-[#2b6ad0]" aria-hidden="true" />
                              ) : (
                                <FiCopy className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>{copiedId === item._id ? 'Copied' : 'Copy Link'}</span>
                            </button>
                            <Link
                              to={`/interview/${item.roomId}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] rounded-lg transition-colors whitespace-nowrap"
                            >
                              <span>Start</span>
                              <FiArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Previous Interviews */}
              <section className="rounded-2xl bg-white border border-[#061e47]/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-[#061e47] flex items-center gap-2">
                    <FiClock className="w-4 h-4 text-[#2b6ad0]" aria-hidden="true" />
                    <span>Previous Interviews</span>
                  </h2>
                  <span className="text-xs font-mono text-[#1f4591]/70 tabular-nums">
                    {previous.length} completed
                  </span>
                </div>

                {previous.length === 0 ? (
                  <p className="text-sm text-[#1f4591]/70 py-4">
                    Ended interview sessions will be archived here.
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
                            <span>{item.interviewee?.name || 'No candidate joined'}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span className="tabular-nums">{formatShortDate(item.scheduledAt)}</span>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-[#1f4591]/70 whitespace-nowrap">
                          Ended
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

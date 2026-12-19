import { useEffect, useState } from 'react';
import {
  FiCheck,
  FiCopy,
  FiCpu,
  FiInfo,
  FiMessageSquare,
} from 'react-icons/fi';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import IntervieweeAIChat from '../components/IntervieweeAIChat.jsx';
import InterviewerAIChat from '../components/InterviewerAIChat.jsx';
import Logo from '../components/Logo.jsx';
import MessagePanel from '../components/MessagePanel.jsx';
import VideoCall from '../components/VideoCall.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import {
  buildInviteLink,
  formatDateTime,
  formatRoleLabel,
} from '../utils/formatters.js';

export default function InterviewRoom() {
  const { roomId: rawRoomId } = useParams();
  const roomId = String(rawRoomId || '').toUpperCase();
  const { user, token, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socket, setSocket] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [activeTab, setActiveTab] = useState('messages'); // messages | ai | info
  const [intervieweeAIOpen, setIntervieweeAIOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    let active = true;
    async function loadRoom() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/interviews/${roomId}`);
        if (active) {
          setInterview(res.data?.interview || null);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to open this interview room.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadRoom();
    return () => {
      active = false;
    };
  }, [roomId]);

  useEffect(() => {
    if (!interview || !user) return;

    const s = io(window.location.origin, {
      withCredentials: true,
      auth: token ? { token } : undefined,
      transports: ['websocket', 'polling'],
    });

    s.on('connect', () => {
      s.emit('room:join', { roomId });
    });

    s.on('room:participants', ({ participants: list } = {}) => {
      if (Array.isArray(list)) {
        setParticipants(list);
      }
    });

    // Privacy-safe indicator ONLY: receives boolean open/close status, never AI messages
    s.on('ai:interviewee-status', ({ isOpen }) => {
      if (user.role === 'interviewer') {
        setIntervieweeAIOpen(Boolean(isOpen));
      }
    });

    s.on('interview:ended', () => {
      setInterview((prev) => (prev ? { ...prev, status: 'ended' } : prev));
    });

    setSocket(s);

    return () => {
      s.emit('room:leave', { roomId });
      s.disconnect();
      setSocket(null);
    };
  }, [interview?._id, roomId, user?.id, user?.role, token]);

  // Notify room (boolean only) when interviewee toggles the AI Assistant tab
  useEffect(() => {
    if (!socket || user?.role !== 'interviewee') return;
    socket.emit('ai:assistant-status', {
      roomId,
      isOpen: activeTab === 'ai',
    });
  }, [socket, activeTab, roomId, user?.role]);

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleEndCall = async () => {
    socket?.emit('webrtc:call-ended', { roomId });
    try {
      await api.post(`/interviews/${roomId}/end`);
    } catch {
      // Continue back to dashboard
    }
    navigate(getDashboardPath());
  };

  const handleLeave = () => {
    socket?.emit('room:leave', { roomId });
    navigate(getDashboardPath());
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f8fe]">
        <p className="text-sm font-medium text-[#1f4591]">Opening interview room {roomId}…</p>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f8fe] px-5">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#061e47]/10 p-8 text-center">
          <h1 className="text-xl font-bold text-[#061e47]">Room Unavailable</h1>
          <p className="mt-2 text-sm text-[#1f4591]/80">
            {error || 'This interview room could not be found.'}
          </p>
          <Link
            to={getDashboardPath()}
            className="mt-6 inline-block px-5 py-2.5 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] rounded-xl"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const inviteLink = buildInviteLink(interview.roomId);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#f4f8fe]">
      {/* Compact Room Header */}
      <header className="h-14 px-4 sm:px-6 bg-white border-b border-[#061e47]/10 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <Link to={getDashboardPath()} className="hidden sm:inline-flex shrink-0" aria-label="Back to Dashboard">
            <Logo size="sm" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-[#061e47] truncate">{interview.title}</h1>
            <div className="flex items-center gap-2 text-xs text-[#1f4591]/75">
              <span className="font-mono text-[#2b6ad0]">{interview.roomId}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="capitalize">{interview.status}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Privacy-safe indicator visible only to interviewer */}
          {user?.role === 'interviewer' && intervieweeAIOpen && (
            <span className="hidden md:inline text-xs font-medium text-[#1f4591]">
              Interviewee opened AI Assistant
            </span>
          )}
          <button
            type="button"
            onClick={() => handleCopy(inviteLink, 'header-link')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1f4591] bg-[#f4f8fe] hover:bg-[#eaf2fd] border border-[#061e47]/10 rounded-lg transition-colors whitespace-nowrap"
          >
            {copiedKey === 'header-link' ? (
              <FiCheck className="w-3.5 h-3.5 text-[#2b6ad0]" aria-hidden="true" />
            ) : (
              <FiCopy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copiedKey === 'header-link' ? 'Copied Link' : 'Copy Invite Link'}</span>
          </button>
        </div>
      </header>

      {/* Main Split Layout */}
      <main className="flex-1 min-h-0 p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-y-auto lg:overflow-hidden">
        {/* Left: Video Interview Section */}
        <section className="lg:col-span-8 min-h-[420px] lg:min-h-0 flex flex-col">
          <VideoCall
            socket={socket}
            roomId={roomId}
            currentUser={user}
            interview={interview}
            participants={participants}
            onEndCall={handleEndCall}
            onLeave={handleLeave}
          />
        </section>

        {/* Right: 3-Tab Sidebar */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#061e47]/10 flex flex-col min-h-[480px] lg:min-h-0 overflow-hidden">
          <div
            role="tablist"
            aria-label="Interview room tools"
            className="grid grid-cols-3 border-b border-[#061e47]/10 bg-[#f4f8fe]/60 p-1 gap-1 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'messages'}
              onClick={() => setActiveTab('messages')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'messages'
                  ? 'bg-white text-[#061e47] shadow-sm'
                  : 'text-[#1f4591]/75 hover:text-[#061e47]'
              }`}
            >
              <FiMessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Messages</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ai'}
              onClick={() => setActiveTab('ai')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'ai'
                  ? 'bg-white text-[#061e47] shadow-sm'
                  : 'text-[#1f4591]/75 hover:text-[#061e47]'
              }`}
            >
              <FiCpu className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>AI Assistant</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'info'}
              onClick={() => setActiveTab('info')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'info'
                  ? 'bg-white text-[#061e47] shadow-sm'
                  : 'text-[#1f4591]/75 hover:text-[#061e47]'
              }`}
            >
              <FiInfo className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Info</span>
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-hidden">
            {activeTab === 'messages' && (
              <MessagePanel roomId={roomId} currentUser={user} socket={socket} />
            )}

            {activeTab === 'ai' &&
              (user?.role === 'interviewer' ? (
                <InterviewerAIChat interviewId={roomId} />
              ) : (
                <IntervieweeAIChat interviewId={roomId} />
              ))}

            {activeTab === 'info' && (
              <div className="p-5 overflow-y-auto nc-scroll h-full space-y-5 text-sm">
                <div>
                  <h2 className="text-sm font-bold text-[#061e47]">Interview Information</h2>
                  <p className="mt-1 text-xs text-[#1f4591]/75">
                    Share the Room ID or invitation link to invite your interview partner.
                  </p>
                </div>

                <dl className="space-y-3 border-t border-[#061e47]/10 pt-4">
                  <div>
                    <dt className="text-xs text-[#1f4591]/70">Title</dt>
                    <dd className="font-semibold text-[#061e47]">{interview.title}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1f4591]/70">Topic</dt>
                    <dd className="text-[#061e47]">{interview.topic}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1f4591]/70">Room ID</dt>
                    <dd className="flex items-center justify-between gap-2 mt-0.5">
                      <span className="font-mono font-semibold text-[#2b6ad0]">{interview.roomId}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(interview.roomId, 'info-id')}
                        className="text-xs font-medium text-[#1f4591] hover:text-[#2b6ad0]"
                      >
                        {copiedKey === 'info-id' ? 'Copied' : 'Copy'}
                      </button>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1f4591]/70">Invitation Link</dt>
                    <dd className="mt-0.5 break-all text-xs font-mono text-[#061e47]/80 bg-[#f4f8fe] p-2.5 rounded-lg border border-[#061e47]/10">
                      {inviteLink}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1f4591]/70">Scheduled</dt>
                    <dd className="text-[#061e47] tabular-nums">{formatDateTime(interview.scheduledAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1f4591]/70">Status</dt>
                    <dd className="capitalize font-medium text-[#2b6ad0]">{interview.status}</dd>
                  </div>
                </dl>

                <div className="border-t border-[#061e47]/10 pt-4">
                  <h3 className="text-xs font-semibold text-[#061e47] mb-2">Participants</h3>
                  <ul className="space-y-2 text-xs">
                    <li className="flex items-center justify-between py-1.5">
                      <span className="font-medium text-[#061e47]">
                        {interview.interviewer?.name || 'Interviewer'}
                      </span>
                      <span className="text-[#1f4591]/70">{formatRoleLabel('interviewer')}</span>
                    </li>
                    <li className="flex items-center justify-between py-1.5">
                      <span className="font-medium text-[#061e47]">
                        {interview.interviewee?.name || 'Not joined yet'}
                      </span>
                      <span className="text-[#1f4591]/70">{formatRoleLabel('interviewee')}</span>
                    </li>
                  </ul>
                </div>

                {user?.role === 'interviewer' && (
                  <div className="border-t border-[#061e47]/10 pt-4 text-xs text-[#1f4591]/80">
                    <span className="font-semibold text-[#061e47]">Candidate AI Assistant: </span>
                    {intervieweeAIOpen
                      ? 'Currently open (contents remain strictly private).'
                      : 'Not currently open.'}
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

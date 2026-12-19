export function getInitials(name) {
  if (!name || typeof name !== 'string') return 'NC';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatShortDate(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatMessageTime(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildInviteLink(roomId, origin = '') {
  const base = origin || (typeof window !== 'undefined' ? window.location.origin : '');
  const cleanRoom = String(roomId || '').trim().toUpperCase();
  return `${base}/interview/${cleanRoom}`;
}

export function extractRoomIdFromInput(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  const match = trimmed.match(/\/interview\/([A-Za-z0-9-]+)/i);
  if (match && match[1]) {
    return match[1].toUpperCase();
  }
  return trimmed.toUpperCase().replace(/\s+/g, '');
}

export function formatRoleLabel(role) {
  if (role === 'interviewer') return 'Interviewer';
  if (role === 'interviewee') return 'Interviewee';
  return 'Member';
}

export function getDifficultyClass(difficulty) {
  if (difficulty === 'Easy') return 'text-[#1f4591]';
  if (difficulty === 'Hard') return 'text-[#061e47] font-semibold';
  return 'text-[#2b6ad0]';
}

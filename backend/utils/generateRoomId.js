import crypto from 'crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomId(length = 6) {
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `NC-${code}`;
}

export function normalizeRoomId(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function isValidRoomId(roomId) {
  return /^NC-[A-Z0-9]{4,12}$/.test(normalizeRoomId(roomId));
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidRole(role) {
  return role === 'interviewer' || role === 'interviewee';
}

export function isValidDifficulty(difficulty) {
  return difficulty === 'Easy' || difficulty === 'Medium' || difficulty === 'Hard';
}

export function sanitizeText(value, maxLength = 4000) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function canAccessAIForRole(userRole, targetRole) {
  return isValidRole(userRole) && userRole === targetRole;
}

export function formatSafeUser(user) {
  if (!user) return null;
  return {
    id: String(user._id || user.id),
    _id: String(user._id || user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

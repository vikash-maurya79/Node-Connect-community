import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { findUserById } from '../config/store.js';
import { formatSafeUser } from '../utils/generateRoomId.js';

const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

export function getJwtSecret() {
  return process.env.JWT_SECRET?.trim() || runtimeFallbackSecret;
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: String(user._id || user.id),
      role: user.role,
      email: user.email,
      name: user.name,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function parseCookieHeader(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex > 0) {
      const key = pair.slice(0, eqIndex).trim();
      const val = pair.slice(eqIndex + 1).trim();
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function extractTokenFromRequest(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return { token: authHeader.slice(7).trim(), source: 'header' };
  }
  const cookies = parseCookieHeader(req.headers.cookie);
  if (cookies.nc_token) {
    return { token: cookies.nc_token, source: 'cookie' };
  }
  return { token: null, source: null };
}

function isSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === String(host).split(',')[0].trim();
  } catch {
    return false;
  }
}

export async function authMiddleware(req, res, next) {
  try {
    const { token, source } = extractTokenFromRequest(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    // Protect cookie-authenticated state-changing requests against cross-site submissions
    const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
    if (source === 'cookie' && isMutation && !req.headers['x-requested-with'] && !isSameOrigin(req)) {
      return res.status(403).json({ message: 'Cross-origin request rejected.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await findUserById(decoded.sub);
    if (!user) {
      return res.status(401).json({ message: 'Account session is no longer valid.' });
    }

    req.user = formatSafeUser(user);
    req.token = token;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}

export async function optionalAuthMiddleware(req, _res, next) {
  try {
    const { token } = extractTokenFromRequest(req);
    if (token) {
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await findUserById(decoded.sub);
      if (user) {
        req.user = formatSafeUser(user);
        req.token = token;
      }
    }
  } catch {
    // Ignore invalid optional token
  }
  return next();
}

export function setAuthCookie(req, res, token) {
  const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').includes('https');
  const attrs = [
    `nc_token=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${7 * 24 * 60 * 60}`,
  ];
  if (isHttps) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearAuthCookie(req, res) {
  const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').includes('https');
  const attrs = ['nc_token=', 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

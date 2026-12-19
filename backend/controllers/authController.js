import bcrypt from 'bcryptjs';
import { createUser, findUserByEmail } from '../config/store.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../middleware/authMiddleware.js';
import {
  formatSafeUser,
  isValidEmail,
  isValidRole,
  sanitizeText,
} from '../utils/generateRoomId.js';

export async function register(req, res, next) {
  try {
    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword =
      typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : password;
    const role = typeof req.body?.role === 'string' ? req.body.role.trim().toLowerCase() : '';

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Please enter your full name (at least 2 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Password and confirm password do not match.' });
    }
    if (!isValidRole(role)) {
      return res.status(400).json({ message: 'Please select a valid role: interviewer or interviewee.' });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const token = signToken(user);
    setAuthCookie(req, res, token);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Please provide both a valid email and password.' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    setAuthCookie(req, res, token);

    return res.status(200).json({
      message: 'Signed in successfully.',
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMe(req, res) {
  return res.status(200).json({
    user: req.user,
    token: req.token,
  });
}

export async function getSession(req, res) {
  if (!req.user) {
    return res.status(200).json({ authenticated: false, user: null, token: null });
  }
  return res.status(200).json({
    authenticated: true,
    user: req.user,
    token: req.token || null,
  });
}

export async function logout(req, res) {
  clearAuthCookie(req, res);
  return res.status(200).json({ message: 'Logged out successfully.' });
}

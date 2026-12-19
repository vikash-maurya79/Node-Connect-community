import express from 'express';
import { getMe, getSession, login, logout, register } from '../controllers/authController.js';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/session', optionalAuthMiddleware, getSession);
router.get('/me', authMiddleware, getMe);
router.post('/logout', logout);

export default router;

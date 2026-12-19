import express from 'express';
import {
  getAIHistory,
  intervieweeChat,
  interviewerChat,
} from '../controllers/aiController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

// Strict backend-level role separation for private AI assistants
router.post('/interviewee/chat', requireRole('interviewee'), intervieweeChat);
router.post('/interviewer/chat', requireRole('interviewer'), interviewerChat);
router.get('/history/:interviewId', getAIHistory);

export default router;

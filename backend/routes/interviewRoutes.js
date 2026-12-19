import express from 'express';
import {
  createInterview,
  endInterview,
  getInterviewByRoomId,
  getMyInterviews,
  joinInterview,
} from '../controllers/interviewController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/create', requireRole('interviewer'), createInterview);
router.post('/join', joinInterview);
router.get('/my-interviews', getMyInterviews);
router.post('/:roomId/end', endInterview);
router.get('/:roomId', getInterviewByRoomId);

export default router;

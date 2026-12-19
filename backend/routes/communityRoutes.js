import express from 'express';
import {
  addComment,
  createPost,
  deletePost,
  getComments,
  getPostById,
  getPosts,
  likePost,
} from '../controllers/communityController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/posts', getPosts);
router.get('/posts/:id', getPostById);
router.get('/posts/:id/comments', getComments);

router.post('/create', authMiddleware, createPost);
router.delete('/posts/:id', authMiddleware, deletePost);
router.post('/posts/:id/like', authMiddleware, likePost);
router.post('/posts/:id/comment', authMiddleware, addComment);

export default router;

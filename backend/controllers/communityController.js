import {
  createCommentRecord,
  createCommunityPostRecord,
  deleteCommunityPostById,
  findCommunityPostById,
  listCommentsByPostId,
  listCommunityPosts,
  toggleCommunityPostLike,
} from '../config/store.js';
import { isValidDifficulty, sanitizeText } from '../utils/generateRoomId.js';

export async function getPosts(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : '';
    const company = typeof req.query.company === 'string' ? req.query.company : '';

    const posts = await listCommunityPosts({ search, difficulty, company });
    return res.status(200).json({ posts });
  } catch (error) {
    return next(error);
  }
}

export async function getPostById(req, res, next) {
  try {
    const post = await findCommunityPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Community post not found.' });
    }
    const comments = await listCommentsByPostId(req.params.id);
    return res.status(200).json({ post, comments });
  } catch (error) {
    return next(error);
  }
}

export async function createPost(req, res, next) {
  try {
    const title = sanitizeText(req.body?.title, 180);
    const description = sanitizeText(req.body?.description, 2000);
    const companyName = sanitizeText(req.body?.companyName, 100);
    const interviewExperience = sanitizeText(req.body?.interviewExperience, 4000);
    const technology = sanitizeText(req.body?.technology, 100) || 'General';
    const difficulty = isValidDifficulty(req.body?.difficulty) ? req.body.difficulty : 'Medium';

    let questions = [];
    if (Array.isArray(req.body?.questions)) {
      questions = req.body.questions
        .map((q) => sanitizeText(q, 500))
        .filter(Boolean)
        .slice(0, 20);
    } else if (typeof req.body?.questions === 'string') {
      questions = req.body.questions
        .split('\n')
        .map((q) => sanitizeText(q.replace(/^[\d.)\-*\s]+/, ''), 500))
        .filter(Boolean)
        .slice(0, 20);
    }

    if (!title || !description || !companyName) {
      return res.status(400).json({
        message: 'Title, description, and company name are required.',
      });
    }

    const post = await createCommunityPostRecord({
      authorId: req.user.id,
      authorName: req.user.name,
      authorRole: req.user.role,
      title,
      description,
      companyName,
      interviewExperience,
      questions,
      difficulty,
      technology,
    });

    return res.status(201).json({
      message: 'Post published to Node-Connect Community.',
      post,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deletePost(req, res, next) {
  try {
    const post = await findCommunityPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Community post not found.' });
    }
    if (String(post.authorId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }
    await deleteCommunityPostById(req.params.id);
    return res.status(200).json({ message: 'Post deleted.' });
  } catch (error) {
    return next(error);
  }
}

export async function likePost(req, res, next) {
  try {
    const updated = await toggleCommunityPostLike(req.params.id, req.user.id);
    if (!updated) {
      return res.status(404).json({ message: 'Community post not found.' });
    }
    return res.status(200).json({ post: updated });
  } catch (error) {
    return next(error);
  }
}

export async function addComment(req, res, next) {
  try {
    const content = sanitizeText(req.body?.content, 1000);
    if (!content) {
      return res.status(400).json({ message: 'Comment cannot be empty.' });
    }

    const post = await findCommunityPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Community post not found.' });
    }

    const comment = await createCommentRecord({
      postId: post._id,
      authorId: req.user.id,
      authorName: req.user.name,
      authorRole: req.user.role,
      content,
    });

    return res.status(201).json({ comment });
  } catch (error) {
    return next(error);
  }
}

export async function getComments(req, res, next) {
  try {
    const post = await findCommunityPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Community post not found.' });
    }
    const comments = await listCommentsByPostId(req.params.id);
    return res.status(200).json({ comments });
  } catch (error) {
    return next(error);
  }
}

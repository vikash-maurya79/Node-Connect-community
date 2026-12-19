import { useState } from 'react';
import {
  FiChevronDown,
  FiChevronUp,
  FiMessageCircle,
  FiSend,
  FiThumbsUp,
  FiTrash2,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import {
  formatRoleLabel,
  formatShortDate,
  getDifficultyClass,
  getInitials,
} from '../utils/formatters.js';

export default function CommunityPost({ post, onLikeUpdated, onDeleted, onCommentAdded }) {
  const { user, isAuthenticated } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [actionError, setActionError] = useState('');

  const isOwner = user && String(post.authorId) === String(user.id);
  const liked = user && Array.isArray(post.likes) && post.likes.includes(String(user.id));

  const toggleComments = async () => {
    const next = !showComments;
    setShowComments(next);
    if (next && comments.length === 0) {
      setLoadingComments(true);
      try {
        const res = await api.get(`/community/posts/${post._id}/comments`);
        setComments(res.data?.comments || []);
      } catch {
        setActionError('Unable to load comments.');
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      setActionError('Please sign in to like posts.');
      return;
    }
    setActionError('');
    try {
      const res = await api.post(`/community/posts/${post._id}/like`);
      if (res.data?.post) {
        onLikeUpdated(res.data.post);
      }
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not update like.'));
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setActionError('Please sign in to post a comment.');
      return;
    }
    if (!commentText.trim() || submittingComment) return;

    setSubmittingComment(true);
    setActionError('');
    try {
      const res = await api.post(`/community/posts/${post._id}/comment`, {
        content: commentText.trim(),
      });
      if (res.data?.comment) {
        setComments((prev) => [...prev, res.data.comment]);
        setCommentText('');
        onCommentAdded(post._id);
      }
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to add comment.'));
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    setActionError('');
    try {
      await api.delete(`/community/posts/${post._id}`);
      onDeleted(post._id);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to delete post.'));
    }
  };

  const hasDetails =
    Boolean(post.interviewExperience) || (Array.isArray(post.questions) && post.questions.length > 0);

  return (
    <article className="rounded-2xl bg-white border border-[#061e47]/10 p-6">
      {/* Author & Unboxed Metadata */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#061e47] text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {getInitials(post.authorName)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-sm">
              <span className="font-semibold text-[#061e47]">{post.authorName}</span>
              <span aria-hidden="true" className="text-[#1f4591]/40">&middot;</span>
              <span className="text-xs text-[#2b6ad0] font-medium">
                {formatRoleLabel(post.authorRole)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#1f4591]/75 mt-0.5">
              <span className="font-medium text-[#061e47]/80">{post.companyName}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{post.technology || 'General'}</span>
              <span aria-hidden="true">&middot;</span>
              <span className={getDifficultyClass(post.difficulty)}>{post.difficulty}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="tabular-nums">{formatShortDate(post.createdAt)}</span>
            </div>
          </div>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={handleDelete}
            aria-label={`Delete post "${post.title}"`}
            className="p-2 rounded-lg text-[#1f4591]/60 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
          >
            <FiTrash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Post Title & Summary */}
      <div className="mt-4">
        <h3 className="text-lg font-bold text-[#061e47] tracking-tight">{post.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#1f4591]/85">{post.description}</p>
      </div>

      {/* Expandable Experience & Questions */}
      {hasDetails && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2b6ad0] hover:text-[#1f4591]"
          >
            <span>{expanded ? 'Hide details' : 'Read full experience & questions'}</span>
            {expanded ? (
              <FiChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <FiChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {expanded && (
            <div className="mt-4 pt-4 border-t border-[#061e47]/10 space-y-4">
              {post.interviewExperience && (
                <div>
                  <h4 className="text-xs font-semibold text-[#061e47] mb-1.5">
                    Interview Experience
                  </h4>
                  <p className="text-sm leading-relaxed text-[#1f4591]/85 whitespace-pre-wrap">
                    {post.interviewExperience}
                  </p>
                </div>
              )}

              {Array.isArray(post.questions) && post.questions.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-[#061e47] mb-2">
                    Questions Asked
                  </h4>
                  <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#061e47]/90">
                    {post.questions.map((q, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {q}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {actionError && (
        <p role="alert" className="mt-3 text-xs text-red-700">
          {actionError}
        </p>
      )}

      {/* Action Bar */}
      <div className="mt-5 pt-4 border-t border-[#061e47]/10 flex items-center gap-5">
        <button
          type="button"
          onClick={handleLike}
          aria-pressed={Boolean(liked)}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
            liked ? 'text-[#2b6ad0]' : 'text-[#1f4591]/75 hover:text-[#061e47]'
          }`}
        >
          <FiThumbsUp className="w-4 h-4" aria-hidden="true" />
          <span className="tabular-nums">
            {post.likes?.length || 0} {post.likes?.length === 1 ? 'Like' : 'Likes'}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleComments}
          aria-expanded={showComments}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1f4591]/75 hover:text-[#061e47] transition-colors"
        >
          <FiMessageCircle className="w-4 h-4" aria-hidden="true" />
          <span className="tabular-nums">
            {(() => {
              const count = post.commentCount ?? comments.length;
              return `${count} ${count === 1 ? 'Comment' : 'Comments'}`;
            })()}
          </span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-[#061e47]/10 space-y-4">
          {loadingComments ? (
            <p className="text-xs text-[#1f4591]/70">Loading comments…</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-[#1f4591]/70">No comments yet. Start the discussion.</p>
          ) : (
            <div className="space-y-3">
              {comments.map((comment) => (
                <div key={comment._id} className="bg-[#f4f8fe] rounded-xl px-4 py-3">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs">
                    <span className="font-semibold text-[#061e47]">{comment.authorName}</span>
                    <span aria-hidden="true" className="text-[#1f4591]/40">&middot;</span>
                    <span className="text-[#2b6ad0]">{formatRoleLabel(comment.authorRole)}</span>
                    <span aria-hidden="true" className="text-[#1f4591]/40">&middot;</span>
                    <span className="text-[#1f4591]/65 tabular-nums">
                      {formatShortDate(comment.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#061e47]/90 leading-relaxed">
                    {comment.content}
                  </p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAddComment} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={isAuthenticated ? 'Add a comment…' : 'Sign in to add a comment'}
              aria-label={`Add a comment on ${post.title}`}
              className="flex-1 min-w-0 px-3.5 py-2 text-sm bg-[#f4f8fe] border border-[#061e47]/10 rounded-xl text-[#061e47] placeholder:text-[#1f4591]/45 focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              aria-label="Post comment"
              className="px-3.5 py-2 rounded-xl bg-[#2b6ad0] hover:bg-[#1f4591] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <FiSend className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reply</span>
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

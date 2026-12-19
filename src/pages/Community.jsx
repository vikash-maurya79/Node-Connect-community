import { useEffect, useState } from 'react';
import { FiPlus, FiSearch, FiX } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import CommunityPost from '../components/CommunityPost.jsx';
import CreatePost from '../components/CreatePost.jsx';
import Footer from '../components/Footer.jsx';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

export default function Community() {
  const { isAuthenticated } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [showCreate, setShowCreate] = useState(false);

  const fetchPosts = async (nextSearch = search, nextDifficulty = difficulty) => {
    setLoading(true);
    try {
      const params = {};
      if (nextSearch.trim()) params.search = nextSearch.trim();
      if (nextDifficulty !== 'All') params.difficulty = nextDifficulty;
      const res = await api.get('/community/posts', { params });
      setPosts(res.data?.posts || []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPosts(search, difficulty);
    }, 180);
    return () => clearTimeout(timer);
  }, [search, difficulty]);

  const handleCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setShowCreate(false);
  };

  const handleLikeUpdated = (updatedPost) => {
    setPosts((prev) =>
      prev.map((p) =>
        String(p._id) === String(updatedPost._id)
          ? { ...p, likes: updatedPost.likes }
          : p
      )
    );
  };

  const handleDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => String(p._id) !== String(postId)));
  };

  const handleCommentAdded = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        String(p._id) === String(postId)
          ? { ...p, commentCount: (p.commentCount || 0) + 1 }
          : p
      )
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f8fe]">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 py-10 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#061e47]/10">
          <div>
            <p className="text-xs font-semibold text-[#2b6ad0] mb-1">Node-Connect Community</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#061e47]">
              Interview Experiences
            </h1>
            <p className="mt-1 text-sm text-[#1f4591]/80">
              Learn from real technical and HR rounds shared by interviewers and candidates.
            </p>
          </div>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => setShowCreate((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] rounded-xl transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              {showCreate ? (
                <>
                  <FiX className="w-4 h-4" aria-hidden="true" />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <FiPlus className="w-4 h-4" aria-hidden="true" />
                  <span>Create Post</span>
                </>
              )}
            </button>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] rounded-xl transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Sign in to Share
            </Link>
          )}
        </div>

        {/* Create Post Form */}
        {showCreate && (
          <CreatePost onCreated={handleCreated} onCancel={() => setShowCreate(false)} />
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <FiSearch
              className="w-4 h-4 text-[#1f4591]/50 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company, technology, or title…"
              aria-label="Search community posts"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#061e47]/15 rounded-xl text-[#061e47] placeholder:text-[#1f4591]/45 focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
            />
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-white border border-[#061e47]/10 rounded-xl self-start sm:self-auto"
            role="group"
            aria-label="Filter by difficulty"
          >
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  difficulty === level
                    ? 'bg-[#061e47] text-white'
                    : 'text-[#1f4591]/80 hover:bg-[#eaf2fd]'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Posts List */}
        {loading ? (
          <div className="py-12 text-center text-sm text-[#1f4591]/75">Loading community posts…</div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#061e47]/10 p-10 text-center">
            <p className="text-base font-semibold text-[#061e47]">No matching posts found</p>
            <p className="mt-1 text-sm text-[#1f4591]/75">
              Try a different search keyword or difficulty filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <CommunityPost
                key={post._id}
                post={post}
                onLikeUpdated={handleLikeUpdated}
                onDeleted={handleDeleted}
                onCommentAdded={handleCommentAdded}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

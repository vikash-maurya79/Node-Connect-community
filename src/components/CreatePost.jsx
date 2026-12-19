import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import api, { getErrorMessage } from '../services/api.js';

export default function CreatePost({ onCreated, onCancel }) {
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [technology, setTechnology] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [description, setDescription] = useState('');
  const [interviewExperience, setInterviewExperience] = useState('');
  const [questions, setQuestions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !companyName.trim() || !description.trim()) {
      setError('Please fill in the title, company name, and short description.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/community/create', {
        title: title.trim(),
        companyName: companyName.trim(),
        technology: technology.trim() || 'General',
        difficulty,
        description: description.trim(),
        interviewExperience: interviewExperience.trim(),
        questions,
      });
      if (res.data?.post) {
        onCreated(res.data.post);
      }
      setTitle('');
      setCompanyName('');
      setTechnology('');
      setDifficulty('Medium');
      setDescription('');
      setInterviewExperience('');
      setQuestions('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not publish your post.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-[#2b6ad0]/30 p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-[#061e47]">Share an Interview Experience</h2>
          <p className="text-xs text-[#1f4591]/75 mt-0.5">
            Help other candidates prepare by sharing real questions and round structure.
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close post form"
            className="p-2 rounded-lg text-[#1f4591]/70 hover:bg-[#eaf2fd]"
          >
            <FiX className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="post-title" className="block text-xs font-medium text-[#061e47] mb-1.5">
              Post Title
            </label>
            <input
              id="post-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. My TCS Digital Technical Round Experience"
              className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
            />
          </div>
          <div>
            <label htmlFor="post-company" className="block text-xs font-medium text-[#061e47] mb-1.5">
              Company Name
            </label>
            <input
              id="post-company"
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. TCS, Infosys, Wipro, HCL"
              className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="post-tech" className="block text-xs font-medium text-[#061e47] mb-1.5">
              Technology / Job Role
            </label>
            <input
              id="post-tech"
              type="text"
              value={technology}
              onChange={(e) => setTechnology(e.target.value)}
              placeholder="e.g. MERN Stack, Java / SQL, React.js"
              className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
            />
          </div>
          <div>
            <label htmlFor="post-difficulty" className="block text-xs font-medium text-[#061e47] mb-1.5">
              Interview Difficulty
            </label>
            <select
              id="post-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] bg-white focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="post-desc" className="block text-xs font-medium text-[#061e47] mb-1.5">
            Short Summary
          </label>
          <textarea
            id="post-desc"
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Summarize the key topics covered during the interview."
            className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
          />
        </div>

        <div>
          <label htmlFor="post-exp" className="block text-xs font-medium text-[#061e47] mb-1.5">
            Detailed Experience (optional)
          </label>
          <textarea
            id="post-exp"
            rows={3}
            value={interviewExperience}
            onChange={(e) => setInterviewExperience(e.target.value)}
            placeholder="Describe each round, duration, and what worked well."
            className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
          />
        </div>

        <div>
          <label htmlFor="post-questions" className="block text-xs font-medium text-[#061e47] mb-1.5">
            Interview Questions (one per line, optional)
          </label>
          <textarea
            id="post-questions"
            rows={3}
            value={questions}
            onChange={(e) => setQuestions(e.target.value)}
            placeholder={'What is the difference between var, let, and const?\nExplain REST API status codes.'}
            className="w-full px-3.5 py-2.5 text-sm border border-[#061e47]/15 rounded-xl text-[#061e47] focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-[#1f4591] hover:bg-[#eaf2fd] rounded-lg"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] disabled:opacity-60 rounded-lg transition-colors"
          >
            {submitting ? 'Publishing…' : 'Publish Post'}
          </button>
        </div>
      </form>
    </section>
  );
}

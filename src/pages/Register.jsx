import { useState } from 'react';
import { FiArrowRight, FiBriefcase, FiLock, FiMail, FiUser } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Register() {
  const { register, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('interviewee');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        role,
      });
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8fe] flex flex-col">
      <header className="px-6 h-16 flex items-center justify-between max-w-6xl w-full mx-auto">
        <Link to="/" aria-label="Node-Connect Home">
          <Logo />
        </Link>
        <Link
          to="/login"
          className="text-sm font-semibold text-[#2b6ad0] hover:text-[#1f4591] transition-colors whitespace-nowrap"
        >
          Sign in
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-8">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-[#061e47]/10 p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#061e47]">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-[#1f4591]/80">
              Choose your role to get started with live interviews and community discussions.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <span className="block text-sm font-medium text-[#061e47] mb-2">Select your role</span>
              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="User role">
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'interviewee'}
                  onClick={() => setRole('interviewee')}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                    role === 'interviewee'
                      ? 'border-[#2b6ad0] bg-[#eaf2fd] text-[#061e47]'
                      : 'border-[#061e47]/15 bg-white text-[#1f4591]/80 hover:border-[#68a4f1]'
                  }`}
                >
                  <FiUser className="w-4 h-4 shrink-0 text-[#2b6ad0]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">Interviewee</div>
                    <div className="text-xs text-[#1f4591]/70">Join &amp; practice</div>
                  </div>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'interviewer'}
                  onClick={() => setRole('interviewer')}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                    role === 'interviewer'
                      ? 'border-[#2b6ad0] bg-[#eaf2fd] text-[#061e47]'
                      : 'border-[#061e47]/15 bg-white text-[#1f4591]/80 hover:border-[#68a4f1]'
                  }`}
                >
                  <FiBriefcase className="w-4 h-4 shrink-0 text-[#2b6ad0]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">Interviewer</div>
                    <div className="text-xs text-[#1f4591]/70">Host &amp; evaluate</div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-[#061e47] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <FiUser
                  className="w-4 h-4 text-[#1f4591]/50 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#061e47]/15 rounded-xl text-[#061e47] placeholder:text-[#1f4591]/40 focus:outline-none focus:ring-2 focus:ring-[#68a4f1] focus:border-[#2b6ad0]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-[#061e47] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <FiMail
                  className="w-4 h-4 text-[#1f4591]/50 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#061e47]/15 rounded-xl text-[#061e47] placeholder:text-[#1f4591]/40 focus:outline-none focus:ring-2 focus:ring-[#68a4f1] focus:border-[#2b6ad0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-[#061e47] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <FiLock
                    className="w-4 h-4 text-[#1f4591]/50 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#061e47]/15 rounded-xl text-[#061e47] placeholder:text-[#1f4591]/40 focus:outline-none focus:ring-2 focus:ring-[#68a4f1] focus:border-[#2b6ad0]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#061e47] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <FiLock
                    className="w-4 h-4 text-[#1f4591]/50 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-confirm"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#061e47]/15 rounded-xl text-[#061e47] placeholder:text-[#1f4591]/40 focus:outline-none focus:ring-2 focus:ring-[#68a4f1] focus:border-[#2b6ad0]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] disabled:opacity-60 rounded-xl transition-colors"
            >
              <span>{submitting ? 'Creating account…' : 'Create Account'}</span>
              {!submitting && <FiArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#1f4591]/80">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#2b6ad0] hover:text-[#1f4591]">
              Login here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

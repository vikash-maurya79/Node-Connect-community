import { useState } from 'react';
import { FiArrowRight, FiLock, FiMail } from 'react-icons/fi';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Login() {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      const redirectTo = location.state?.from;
      if (redirectTo && redirectTo.startsWith('/interview/')) {
        navigate(redirectTo, { replace: true });
      } else {
        navigate(getDashboardPath(user.role), { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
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
          to="/register"
          className="text-sm font-semibold text-[#2b6ad0] hover:text-[#1f4591] transition-colors whitespace-nowrap"
        >
          Create account
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#061e47]/10 p-8">
          <div className="mb-7">
            <h1 className="text-2xl font-bold tracking-tight text-[#061e47]">
              Sign in to Node-Connect
            </h1>
            <p className="mt-1.5 text-sm text-[#1f4591]/80">
              Access your interview rooms, messages, and private AI workspace.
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
              <label htmlFor="login-email" className="block text-sm font-medium text-[#061e47] mb-1.5">
                Email address
              </label>
              <div className="relative">
                <FiMail
                  className="w-4 h-4 text-[#1f4591]/50 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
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

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-[#061e47] mb-1.5">
                Password
              </label>
              <div className="relative">
                <FiLock
                  className="w-4 h-4 text-[#1f4591]/50 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#061e47]/15 rounded-xl text-[#061e47] placeholder:text-[#1f4591]/40 focus:outline-none focus:ring-2 focus:ring-[#68a4f1] focus:border-[#2b6ad0]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] disabled:opacity-60 rounded-xl transition-colors"
            >
              <span>{submitting ? 'Signing in…' : 'Login'}</span>
              {!submitting && <FiArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#1f4591]/80">
            New to Node-Connect?{' '}
            <Link to="/register" className="font-semibold text-[#2b6ad0] hover:text-[#1f4591]">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

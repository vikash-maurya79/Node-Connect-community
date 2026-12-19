import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="bg-[#061e47] text-white mt-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-white/15">
          <div>
            <Logo variant="light" />
            <p className="mt-3 text-sm text-[#68a4f1]/90 max-w-sm">
              Connecting interviewers and candidates through live video sessions, private AI guidance, and shared interview experiences.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-sm text-white/85">
            <Link to="/" className="hover:text-[#68a4f1] transition-colors whitespace-nowrap">
              Home
            </Link>
            <Link to="/community" className="hover:text-[#68a4f1] transition-colors whitespace-nowrap">
              Community
            </Link>
            <Link to="/login" className="hover:text-[#68a4f1] transition-colors whitespace-nowrap">
              Login
            </Link>
            <Link to="/register" className="hover:text-[#68a4f1] transition-colors whitespace-nowrap">
              Register
            </Link>
          </nav>
        </div>
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-white/65">
          <span>&copy; {new Date().getFullYear()} Node-Connect. All rights reserved.</span>
          <span>Connect. Interview. Grow.</span>
        </div>
      </div>
    </footer>
  );
}

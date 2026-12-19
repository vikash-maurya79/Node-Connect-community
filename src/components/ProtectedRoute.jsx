import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, allowedRole }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#f4f8fe]">
        <div className="text-sm font-medium text-[#1f4591]">Checking your session…</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    const redirectPath =
      user?.role === 'interviewer' ? '/dashboard/interviewer' : '/dashboard/interviewee';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}

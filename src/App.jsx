import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import Community from './pages/Community.jsx';
import IntervieweeDashboard from './pages/IntervieweeDashboard.jsx';
import InterviewerDashboard from './pages/InterviewerDashboard.jsx';
import InterviewRoom from './pages/InterviewRoom.jsx';
import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/Login.jsx';
import Profile from './pages/Profile.jsx';
import Register from './pages/Register.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/community" element={<Community />} />

          <Route
            path="/dashboard/interviewee"
            element={
              <ProtectedRoute allowedRole="interviewee">
                <IntervieweeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/interviewer"
            element={
              <ProtectedRoute allowedRole="interviewer">
                <InterviewerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/:roomId"
            element={
              <ProtectedRoute>
                <InterviewRoom />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

import { BrowserRouter as Router, Routes, Route, Navigate, useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from "react";
import { LoginPage } from "./components/LoginPage";
import { Dashboard } from "./components/Dashboard";
import { BookingForm } from "./components/BookingForm";
import { CandidateSummary } from "./components/CandidateSummary";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Meeting, Interview } from "./types/api";
import { apiService } from "./services/api";

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

// Dashboard Route Component
function DashboardRoute() {
  return <Dashboard />;
}

// Meeting Form Route Component
function MeetingFormRoute() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(false);

  const isEditing = id && id !== 'new';

  useEffect(() => {
    if (isEditing) {
      loadMeetingForEdit(id);
    }
  }, [id, isEditing]);

  const loadMeetingForEdit = async (meetingId: string) => {
    try {
      setLoading(true);
      const meeting = await apiService.getMeetingById(meetingId);
      setEditingMeeting(meeting);
    } catch (error) {
      console.error("Failed to load meeting for editing:", error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading meeting...</p>
        </div>
      </div>
    );
  }

  return (
    <BookingForm
      onBack={handleBack}
      editingMeeting={editingMeeting}
    />
  );
}

// Meeting Summary Route Component
function MeetingSummaryRoute() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadMeetingDetails(id);
    }
  }, [id]);

  const loadMeetingDetails = async (meetingId: string) => {
    try {
      setLoading(true);
      const meeting = await apiService.getMeetingById(meetingId);
      setSelectedMeeting(meeting);
    } catch (error) {
      console.error("Failed to load meeting details:", error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading meeting details...</p>
        </div>
      </div>
    );
  }

  if (!selectedMeeting) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">Meeting not found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-indigo-600 hover:underline"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <CandidateSummary meeting={selectedMeeting} />;
}

// Main App Content
function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route 
        path="/login" 
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} 
      />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardRoute />
        </ProtectedRoute>
      } />
      
      <Route path="/new-meeting" element={
        <ProtectedRoute>
          <MeetingFormRoute />
        </ProtectedRoute>
      } />
      
      <Route path="/edit-meeting/:id" element={
        <ProtectedRoute>
          <MeetingFormRoute />
        </ProtectedRoute>
      } />
      
      <Route path="/meeting/:id" element={
        <ProtectedRoute>
          <MeetingSummaryRoute />
        </ProtectedRoute>
      } />
      
      {/* Default Routes */}
      <Route path="/" element={
        isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
      } />
      
      {/* 404 Route */}
      <Route path="*" element={
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Page Not Found</h1>
            <p className="text-gray-600 mb-4">The page you're looking for doesn't exist.</p>
            <button
              onClick={() => window.location.href = isAuthenticated ? '/dashboard' : '/login'}
              className="text-indigo-600 hover:underline"
            >
              Go {isAuthenticated ? 'to Dashboard' : 'to Login'}
            </button>
          </div>
        </div>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

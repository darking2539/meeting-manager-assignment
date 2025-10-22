import { useState } from "react";
import { LoginPage } from "./components/LoginPage";
import { Dashboard } from "./components/Dashboard";
import { BookingForm } from "./components/BookingForm";
import { CandidateSummary } from "./components/CandidateSummary";

type Page = "login" | "dashboard" | "booking" | "candidate-summary";

interface Interview {
  id: string;
  date: string;
  interviewer: string;
  round: string;
  result: "Pass" | "Fail";
  feedback: string;
}

interface Meeting {
  id: string;
  candidateName: string;
  position: string;
  date: string;
  time: string;
  status: "Confirmed" | "Pending";
  meetingType: string;
  meetingLink?: string;
  notes?: string;
  interviewHistory?: Interview[];
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("login");
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [editingMeetingId, setEditingMeetingId] = useState<string | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([
    {
      id: "1",
      candidateName: "Alice Johnson",
      position: "Software Engineer",
      date: "Oct 28, 2025",
      time: "10:00 AM – 11:00 AM",
      status: "Confirmed",
      meetingType: "Zoom",
      meetingLink: "https://zoom.us/j/123456789",
      notes: "Technical interview - focus on system design",
      interviewHistory: [
        {
          id: "1-1",
          date: "Oct 5, 2025",
          interviewer: "John Smith",
          round: "Phone Screening",
          result: "Pass",
          feedback: "Good communication skills, technical knowledge seems solid."
        },
        {
          id: "1-2",
          date: "Oct 10, 2025",
          interviewer: "Sarah Johnson",
          round: "Technical Interview",
          result: "Pass",
          feedback: "Strong problem-solving abilities. Completed coding challenges efficiently."
        }
      ]
    },
    {
      id: "2",
      candidateName: "Bob Smith",
      position: "Frontend Developer",
      date: "Oct 29, 2025",
      time: "2:00 PM – 3:00 PM",
      status: "Pending",
      meetingType: "Onsite",
      notes: "Final round interview with the team",
      interviewHistory: [
        {
          id: "2-1",
          date: "Oct 15, 2025",
          interviewer: "Mike Chen",
          round: "Initial Screening",
          result: "Pass",
          feedback: "Great portfolio and experience with React."
        }
      ]
    },
    {
      id: "3",
      candidateName: "Carol Martinez",
      position: "Backend Developer",
      date: "Oct 30, 2025",
      time: "11:00 AM – 12:00 PM",
      status: "Confirmed",
      meetingType: "Google Meet",
      meetingLink: "https://meet.google.com/abc-defg-hij",
      notes: "Initial screening interview",
      interviewHistory: []
    }
  ]);

  const handleLogin = () => {
    setCurrentPage("dashboard");
  };

  const handleGuestLogin = () => {
    setCurrentPage("dashboard");
  };

  const handleLogout = () => {
    setCurrentPage("login");
    setSelectedMeetingId(null);
  };

  const handleViewDetails = (meetingId: string) => {
    setSelectedMeetingId(meetingId);
    setCurrentPage("candidate-summary");
  };

  const handleNewMeeting = () => {
    setEditingMeetingId(null);
    setCurrentPage("booking");
  };

  const handleBackToDashboard = () => {
    setCurrentPage("dashboard");
    setSelectedMeetingId(null);
    setEditingMeetingId(null);
  };

  const handleSubmitBooking = (formData: any) => {
    if (formData.id) {
      // Edit existing meeting
      setMeetings(meetings.map(meeting => 
        meeting.id === formData.id 
          ? {
              ...meeting,
              candidateName: formData.candidateName,
              position: formData.position,
              date: new Date(formData.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
              }),
              time: `${formData.startTime} – ${formData.endTime}`,
              status: formData.status || meeting.status,
              meetingType: formData.meetingType,
              meetingLink: formData.meetingLink,
              notes: formData.notes
            }
          : meeting
      ));
    } else {
      // Create new meeting
      const newMeeting: Meeting = {
        id: String(Date.now()),
        candidateName: formData.candidateName,
        position: formData.position,
        date: new Date(formData.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        }),
        time: `${formData.startTime} – ${formData.endTime}`,
        status: "Pending",
        meetingType: formData.meetingType,
        meetingLink: formData.meetingLink,
        notes: formData.notes
      };

      setMeetings([...meetings, newMeeting]);
    }
    
    setCurrentPage("dashboard");
    setEditingMeetingId(null);
  };

  const handleEditMeeting = (meetingId: string) => {
    setEditingMeetingId(meetingId);
    setCurrentPage("booking");
  };

  const handleCancelMeeting = (meetingId: string) => {
    setMeetings(meetings.filter(m => m.id !== meetingId));
    setCurrentPage("dashboard");
  };

  const handleAddInterviewHistory = (meetingId: string, interview: Omit<Interview, 'id'>) => {
    setMeetings(meetings.map(meeting => 
      meeting.id === meetingId 
        ? {
            ...meeting,
            interviewHistory: [
              ...(meeting.interviewHistory || []),
              {
                ...interview,
                id: `${meetingId}-${Date.now()}`
              }
            ]
          }
        : meeting
    ));
  };

  const selectedMeeting = meetings.find(m => m.id === selectedMeetingId);
  const editingMeeting = meetings.find(m => m.id === editingMeetingId);

  return (
    <div className="size-full">
      {currentPage === "login" && (
        <LoginPage onLogin={handleLogin} onGuestLogin={handleGuestLogin} />
      )}
      {currentPage === "dashboard" && (
        <Dashboard
          meetings={meetings}
          onViewDetails={handleViewDetails}
          onNewMeeting={handleNewMeeting}
          onLogout={handleLogout}
        />
      )}
      {currentPage === "booking" && (
        <BookingForm
          onBack={handleBackToDashboard}
          onSubmit={handleSubmitBooking}
          editingMeeting={editingMeeting}
        />
      )}
      {currentPage === "candidate-summary" && selectedMeeting && (
        <CandidateSummary
          meeting={selectedMeeting}
          onBack={handleBackToDashboard}
          onEdit={handleEditMeeting}
          onCancel={handleCancelMeeting}
          onAddInterviewHistory={handleAddInterviewHistory}
        />
      )}
    </div>
  );
}

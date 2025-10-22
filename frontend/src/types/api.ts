// API Response types matching backend

export interface Interview {
  id: string;
  date: string;
  interviewer: string;
  round: string;
  result: "Pass" | "Fail";
  feedback: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Meeting {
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
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

// API Request types
export interface CreateMeetingRequest {
  candidateName: string;
  position: string;
  date: string;
  startTime: string;
  endTime: string;
  meetingType: string;
  meetingLink?: string;
  notes?: string;
  status?: "Confirmed" | "Pending";
}

export interface UpdateMeetingRequest extends Partial<CreateMeetingRequest> {
  id: string;
}

export interface CreateInterviewRequest {
  date: string;
  interviewer: string;
  round: string;
  result: "Pass" | "Fail";
  feedback: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: "Confirmed" | "Pending";
  position?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  error: string;
  code: string;
  details?: any;
}

// Position and meeting type constants
export const POSITIONS = [
  "Software Engineer",
  "Senior Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "DevOps Engineer",
  "Product Manager",
  "UI/UX Designer",
  "Data Scientist"
] as const;

export const MEETING_TYPES = [
  "Onsite",
  "Zoom",
  "Google Meet",
  "Microsoft Teams"
] as const;

export const INTERVIEW_ROUNDS = [
  "Phone Screening",
  "Technical Interview",
  "System Design",
  "Behavioral Interview",
  "Final Interview",
  "Team Interview"
] as const;

export type Position = typeof POSITIONS[number];
export type MeetingType = typeof MEETING_TYPES[number];
export type InterviewRound = typeof INTERVIEW_ROUNDS[number];
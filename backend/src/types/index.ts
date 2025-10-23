import { Request } from 'express';

// Core data types based on frontend requirements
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
  password: string; // hashed
  name: string;
  role: "user";
  createdAt?: string;
  updatedAt?: string;
}

// Database structure
export interface Database {
  users: User[];
  meetings: Meeting[];
  lastMeetingId: number;
  lastUserId: number;
  lastInterviewId: number;
}

// API Request/Response types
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

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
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

// Error types
export interface ApiError {
  message: string;
  code: string;
  details?: any;
}

// Express Request extensions
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

// Position options matching frontend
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

export type Position = typeof POSITIONS[number];

// Meeting type options matching frontend
export const MEETING_TYPES = [
  "Onsite",
  "Zoom", 
  "Google Meet",
  "Microsoft Teams"
] as const;

export type MeetingType = typeof MEETING_TYPES[number];

// Interview round types
export const INTERVIEW_ROUNDS = [
  "Phone Screening",
  "Technical Interview", 
  "System Design",
  "Behavioral Interview",
  "Final Interview",
  "Team Interview"
] as const;

export type InterviewRound = typeof INTERVIEW_ROUNDS[number];
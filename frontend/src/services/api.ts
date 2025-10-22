import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import {
  LoginRequest,
  LoginResponse,
  Meeting,
  CreateMeetingRequest,
  UpdateMeetingRequest,
  CreateInterviewRequest,
  Interview,
  PaginatedResponse,
  PaginationQuery,
  User,
  ApiError
} from '../types/api';

// Get backend URL from environment variables
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: `${BACKEND_URL}/api`,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors and token expiration
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error: AxiosError<ApiError>) => {
        // Handle token expiration
        if (error.response?.status === 401) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          // Optionally redirect to login page
          window.location.href = '/';
        }

        // Format error message
        const errorMessage = error.response?.data?.error || 'An error occurred';
        const errorCode = error.response?.data?.code || 'UNKNOWN_ERROR';
        
        return Promise.reject({
          message: errorMessage,
          code: errorCode,
          status: error.response?.status,
          details: error.response?.data?.details
        });
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.api.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  }

  async guestLogin(): Promise<LoginResponse> {
    const response = await this.api.post<LoginResponse>('/auth/guest');
    return response.data;
  }

  async logout(): Promise<void> {
    await this.api.post('/auth/logout');
  }

  async getCurrentUser(): Promise<{ user: User }> {
    const response = await this.api.get<{ user: User }>('/auth/me');
    return response.data;
  }

  // Meeting endpoints
  async getMeetings(params?: PaginationQuery): Promise<PaginatedResponse<Meeting>> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.position) queryParams.append('position', params.position);

    const response = await this.api.get<PaginatedResponse<Meeting>>(
      `/meetings?${queryParams.toString()}`
    );
    return response.data;
  }

  async getMeetingById(id: string): Promise<Meeting> {
    const response = await this.api.get<{ data: Meeting }>(`/meetings/${id}`);
    return response.data.data;
  }

  async createMeeting(meeting: CreateMeetingRequest): Promise<Meeting> {
    const response = await this.api.post<Meeting>('/meetings', meeting);
    return response.data;
  }

  async updateMeeting(id: string, meeting: Partial<CreateMeetingRequest>): Promise<Meeting> {
    const response = await this.api.put<Meeting>(`/meetings/${id}`, meeting);
    return response.data;
  }

  async deleteMeeting(id: string): Promise<void> {
    await this.api.delete(`/meetings/${id}`);
  }

  // Interview history endpoints
  async getInterviewHistory(meetingId: string): Promise<Interview[]> {
    const response = await this.api.get<{data: Interview[]}>(`/meetings/${meetingId}/interviews`);
    return response.data.data;
  }

  async addInterviewHistory(meetingId: string, interview: CreateInterviewRequest): Promise<Interview> {
    const response = await this.api.post<Interview>(`/meetings/${meetingId}/interviews`, interview);
    return response.data;
  }

  // Utility methods
  setAuthToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  clearAuthToken(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  }

  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  isAuthenticated(): boolean {
    return !!this.getAuthToken();
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();

// Export the class for testing or custom instances
export default ApiService;
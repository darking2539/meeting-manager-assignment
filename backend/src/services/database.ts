import fs from 'fs';
import path from 'path';
import { AuthService } from '../utils/auth';
import { Database, Meeting, User, Interview } from '../types';

class DatabaseService {
  private dbPath: string;
  private db!: Database;

  constructor(dbPath: string = './data/database.json') {
    this.dbPath = path.resolve(dbPath);
    this.initializeDatabase();
  }

  private async initializeDatabase(): Promise<void> {
    try {
      // Ensure data directory exists
      const dataDir = path.dirname(this.dbPath);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      // Load existing database or create new one
      if (fs.existsSync(this.dbPath)) {
        const data = fs.readFileSync(this.dbPath, 'utf8').trim();
        
        // Check if file is empty or only contains {}
        if (!data || data === '' || data === '{}') {
          console.log('Database file is empty or contains only {}. Initializing with default data...');
          this.db = await this.createInitialDatabase();
          this.saveDatabase();
        } else {
          try {
            const parsedData = JSON.parse(data);
            // Check if parsed data is empty object or missing required properties
            if (!parsedData || 
                Object.keys(parsedData).length === 0 ||
                !parsedData.users || 
                !parsedData.meetings || 
                parsedData.users.length === 0) {
              console.log('Database file contains invalid or incomplete data. Reinitializing...');
              this.db = await this.createInitialDatabase();
              this.saveDatabase();
            } else {
              this.db = parsedData;
            }
          } catch (parseError) {
            console.log('Database file contains invalid JSON. Reinitializing...');
            this.db = await this.createInitialDatabase();
            this.saveDatabase();
          }
        }
      } else {
        console.log('Database file does not exist. Creating new database...');
        this.db = await this.createInitialDatabase();
        this.saveDatabase();
      }
    } catch (error) {
      console.error('Error initializing database:', error);
      this.db = await this.createInitialDatabase();
      this.saveDatabase();
    }
  }

  private async createInitialDatabase(): Promise<Database> {
    const now = new Date().toISOString();
    
    var passwordAdmin = await AuthService.hashPassword('admin123');
    var passwordRecruiter = await AuthService.hashPassword('recruiter123');

    return {
      users: [
        {
          id: '1',
          email: 'admin@company.com',
          password: passwordAdmin, // "admin123" hashed
          name: 'Admin User',
          role: 'user',
          createdAt: now,
          updatedAt: now
        },
        {
          id: '2', 
          email: 'recruiter@company.com',
          password: passwordRecruiter, // "recruiter123" hashed
          name: 'HR Recruiter',
          role: 'user',
          createdAt: now,
          updatedAt: now
        }
      ],
      meetings: [
        {
          id: '1',
          candidateName: 'Suphadet Vatjanajaroenrat',
          position: 'Senior Software Engineer',
          date: 'Oct 31, 2025',
          time: '13:00 PM - 15:00 PM',
          status: 'Confirmed',
          meetingType: 'On-site',
          meetingLink: '',
          notes: 'Technical interview - focus on system design',
          interviewHistory: [
            {
              id: '1-1',
              date: 'Oct 5, 2025',
              interviewer: 'John Smith',
              round: 'Phone Screening',
              result: 'Pass',
              feedback: 'Good communication skills, technical knowledge seems solid.',
              createdAt: now,
              updatedAt: now
            },
            {
              id: '1-2',
              date: 'Oct 10, 2025',
              interviewer: 'Sarah Johnson',
              round: 'Technical Interview',
              result: 'Pass',
              feedback: 'Strong problem-solving abilities. Completed coding challenges efficiently.',
              createdAt: now,
              updatedAt: now
            }
          ],
          createdAt: now,
          updatedAt: now
        },
      ],
      lastMeetingId: 1,
      lastUserId: 2,
      lastInterviewId: 2
    };
  }

  private saveDatabase(): void {
    try {
      fs.writeFileSync(this.dbPath, JSON.stringify(this.db, null, 2));
    } catch (error) {
      console.error('Error saving database:', error);
      throw new Error('Failed to save database');
    }
  }

  // User methods
  getAllUsers(): User[] {
    return this.db.users;
  }

  getUserById(id: string): User | undefined {
    return this.db.users.find(user => user.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.db.users.find(user => user.email === email);
  }

  createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const now = new Date().toISOString();
    const newUser: User = {
      ...userData,
      id: String(++this.db.lastUserId),
      createdAt: now,
      updatedAt: now
    };

    this.db.users.push(newUser);
    this.saveDatabase();
    return newUser;
  }

  // Meeting methods
  getAllMeetings(options?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'Confirmed' | 'Pending';
    position?: string;
  }): { meetings: Meeting[]; total: number } {
    let meetings = [...this.db.meetings];

    // Apply filters
    if (options?.search) {
      const searchLower = options.search.toLowerCase();
      meetings = meetings.filter(meeting => 
        meeting.candidateName.toLowerCase().includes(searchLower) ||
        meeting.position.toLowerCase().includes(searchLower) ||
        meeting.notes?.toLowerCase().includes(searchLower)
      );
    }

    if (options?.status) {
      meetings = meetings.filter(meeting => meeting.status === options.status);
    }

    if (options?.position) {
      meetings = meetings.filter(meeting => meeting.position === options.position);
    }

    const total = meetings.length;

    // Apply pagination
    if (options?.page && options?.limit) {
      const startIndex = (options.page - 1) * options.limit;
      meetings = meetings.slice(startIndex, startIndex + options.limit);
    }

    return { meetings, total };
  }

  getMeetingById(id: string): Meeting | undefined {
    return this.db.meetings.find(meeting => meeting.id === id);
  }

  createMeeting(meetingData: Omit<Meeting, 'id' | 'createdAt' | 'updatedAt'>): Meeting {
    const now = new Date().toISOString();
    const newMeeting: Meeting = {
      ...meetingData,
      id: String(++this.db.lastMeetingId),
      interviewHistory: [],
      createdAt: now,
      updatedAt: now
    };

    this.db.meetings.push(newMeeting);
    this.saveDatabase();
    return newMeeting;
  }

  updateMeeting(id: string, updates: Partial<Meeting>): Meeting | null {
    const meetingIndex = this.db.meetings.findIndex(meeting => meeting.id === id);
    
    if (meetingIndex === -1) {
      return null;
    }

    const updatedMeeting = {
      ...this.db.meetings[meetingIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.db.meetings[meetingIndex] = updatedMeeting;
    this.saveDatabase();
    return updatedMeeting;
  }

  deleteMeeting(id: string): boolean {
    const initialLength = this.db.meetings.length;
    this.db.meetings = this.db.meetings.filter(meeting => meeting.id !== id);
    
    if (this.db.meetings.length < initialLength) {
      this.saveDatabase();
      return true;
    }
    return false;
  }

  // Interview history methods
  addInterviewToMeeting(meetingId: string, interviewData: Omit<Interview, 'id' | 'createdAt' | 'updatedAt'>): Interview | null {
    const meetingIndex = this.db.meetings.findIndex(meeting => meeting.id === meetingId);
    
    if (meetingIndex === -1) {
      return null;
    }

    const now = new Date().toISOString();
    const newInterview: Interview = {
      ...interviewData,
      id: `${meetingId}-${++this.db.lastInterviewId}`,
      createdAt: now,
      updatedAt: now
    };

    if (!this.db.meetings[meetingIndex].interviewHistory) {
      this.db.meetings[meetingIndex].interviewHistory = [];
    }

    this.db.meetings[meetingIndex].interviewHistory!.push(newInterview);
    this.db.meetings[meetingIndex].updatedAt = now;
    
    this.saveDatabase();
    return newInterview;
  }

  getInterviewsForMeeting(meetingId: string): Interview[] {
    const meeting = this.getMeetingById(meetingId);
    return meeting?.interviewHistory || [];
  }

  // Database utilities
  async resetDatabase(): Promise<void> {
    this.db = await this.createInitialDatabase();
    this.saveDatabase();
  }

  backup(): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = `${this.dbPath}.backup.${timestamp}`;
    fs.copyFileSync(this.dbPath, backupPath);
    return backupPath;
  }
}

// Export singleton instance
export const db = new DatabaseService(process.env.DB_PATH);
export default DatabaseService;
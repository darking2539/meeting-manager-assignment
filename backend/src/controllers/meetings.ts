import { Request, Response } from 'express';
import { db } from '../services/database';
import { CreateMeetingRequest, UpdateMeetingRequest, PaginatedResponse, Meeting, AuthenticatedRequest } from '../types';

export class MeetingController {
  static async getAllMeetings(req: Request, res: Response): Promise<void> {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        status,
        position
      } = req.query as any;

      const { meetings, total } = db.getAllMeetings({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        status,
        position
      });

      const totalPages = Math.ceil(total / parseInt(limit));

      const response: PaginatedResponse<Meeting> = {
        data: meetings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages
        }
      };

      res.status(200).json(response);
    } catch (error) {
      console.error('Get meetings error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  static async getMeetingById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const meeting = db.getMeetingById(id);
      if (!meeting) {
        res.status(404).json({
          error: 'Meeting not found',
          code: 'MEETING_NOT_FOUND'
        });
        return;
      }

      res.status(200).json({ data: meeting });
    } catch (error) {
      console.error('Get meeting error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  static async createMeeting(req: Request, res: Response): Promise<void> {
    try {
      const meetingData: CreateMeetingRequest = req.body;

      // Convert time format from frontend to backend
      const timeString = `${meetingData.startTime} – ${meetingData.endTime}`;
      
      // Convert date format
      const dateObj = new Date(meetingData.date);
      const formattedDate = dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });

      const newMeeting = db.createMeeting({
        candidateName: meetingData.candidateName,
        position: meetingData.position,
        date: formattedDate,
        time: timeString,
        status: meetingData.status || 'Pending',
        meetingType: meetingData.meetingType,
        meetingLink: meetingData.meetingLink,
        notes: meetingData.notes
      });

      res.status(201).json({
        message: 'Meeting created successfully',
        data: newMeeting
      });
    } catch (error) {
      console.error('Create meeting error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  static async updateMeeting(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData: Partial<CreateMeetingRequest> = req.body;

      const existingMeeting = db.getMeetingById(id);
      if (!existingMeeting) {
        res.status(404).json({
          error: 'Meeting not found',
          code: 'MEETING_NOT_FOUND'
        });
        return;
      }

      // Prepare update object
      const updates: Partial<Meeting> = {};

      if (updateData.candidateName !== undefined) {
        updates.candidateName = updateData.candidateName;
      }
      if (updateData.position !== undefined) {
        updates.position = updateData.position;
      }
      if (updateData.date !== undefined) {
        const dateObj = new Date(updateData.date);
        updates.date = dateObj.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        });
      }
      if (updateData.startTime && updateData.endTime) {
        updates.time = `${updateData.startTime} – ${updateData.endTime}`;
      }
      if (updateData.status !== undefined) {
        updates.status = updateData.status;
      }
      if (updateData.meetingType !== undefined) {
        updates.meetingType = updateData.meetingType;
      }
      if (updateData.meetingLink !== undefined) {
        updates.meetingLink = updateData.meetingLink;
      }
      if (updateData.notes !== undefined) {
        updates.notes = updateData.notes;
      }

      const updatedMeeting = db.updateMeeting(id, updates);

      res.status(200).json({
        message: 'Meeting updated successfully',
        data: updatedMeeting
      });
    } catch (error) {
      console.error('Update meeting error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  static async deleteMeeting(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const exists = db.getMeetingById(id);
      if (!exists) {
        res.status(404).json({
          error: 'Meeting not found',
          code: 'MEETING_NOT_FOUND'
        });
        return;
      }

      const deleted = db.deleteMeeting(id);
      if (!deleted) {
        res.status(500).json({
          error: 'Failed to delete meeting',
          code: 'DELETE_FAILED'
        });
        return;
      }

      res.status(200).json({
        message: 'Meeting deleted successfully'
      });
    } catch (error) {
      console.error('Delete meeting error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  static async getInterviewHistory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const meeting = db.getMeetingById(id);
      if (!meeting) {
        res.status(404).json({
          error: 'Meeting not found',
          code: 'MEETING_NOT_FOUND'
        });
        return;
      }

      const interviews = db.getInterviewsForMeeting(id);
      res.status(200).json({ data: interviews });
    } catch (error) {
      console.error('Get interview history error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  static async addInterviewHistory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const interviewData = req.body;

      const meeting = db.getMeetingById(id);
      if (!meeting) {
        res.status(404).json({
          error: 'Meeting not found',
          code: 'MEETING_NOT_FOUND'
        });
        return;
      }

      const newInterview = db.addInterviewToMeeting(id, interviewData);
      if (!newInterview) {
        res.status(500).json({
          error: 'Failed to add interview history',
          code: 'ADD_INTERVIEW_FAILED'
        });
        return;
      }

      res.status(201).json({
        message: 'Interview history added successfully',
        data: newInterview
      });
    } catch (error) {
      console.error('Add interview history error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }
}
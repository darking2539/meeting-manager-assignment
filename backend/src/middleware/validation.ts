import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { POSITIONS, MEETING_TYPES } from '../types';

export const validateSchema = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      res.status(400).json({
        error: 'Validation error',
        code: 'VALIDATION_ERROR',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
      return;
    }
    
    next();
  };
};

// Validation schemas
export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters long',
    'any.required': 'Password is required'
  })
});

export const createMeetingSchema = Joi.object({
  candidateName: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Candidate name must be at least 2 characters',
    'string.max': 'Candidate name cannot exceed 100 characters',
    'any.required': 'Candidate name is required'
  }),
  position: Joi.string().valid(...POSITIONS).required().messages({
    'any.only': `Position must be one of: ${POSITIONS.join(', ')}`,
    'any.required': 'Position is required'
  }),
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required().messages({
    'string.pattern.base': 'Date must be in YYYY-MM-DD format',
    'any.required': 'Date is required'
  }),
  startTime: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required().messages({
    'string.pattern.base': 'Start time must be in HH:MM format',
    'any.required': 'Start time is required'
  }),
  endTime: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required().messages({
    'string.pattern.base': 'End time must be in HH:MM format',
    'any.required': 'End time is required'
  }),
  meetingType: Joi.string().valid(...MEETING_TYPES).required().messages({
    'any.only': `Meeting type must be one of: ${MEETING_TYPES.join(', ')}`,
    'any.required': 'Meeting type is required'
  }),
  meetingLink: Joi.string().uri().optional().allow('').messages({
    'string.uri': 'Meeting link must be a valid URL'
  }),
  notes: Joi.string().max(500).optional().allow('').messages({
    'string.max': 'Notes cannot exceed 500 characters'
  }),
  status: Joi.string().valid('Confirmed', 'Pending').optional().messages({
    'any.only': 'Status must be either Confirmed or Pending'
  })
});

export const updateMeetingSchema = Joi.object({
  candidateName: Joi.string().min(2).max(100).optional(),
  position: Joi.string().valid(...POSITIONS).optional(),
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startTime: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  endTime: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  meetingType: Joi.string().valid(...MEETING_TYPES).optional(),
  meetingLink: Joi.string().uri().optional().allow(''),
  notes: Joi.string().max(500).optional().allow(''),
  status: Joi.string().valid('Confirmed', 'Pending').optional()
});

export const createInterviewSchema = Joi.object({
  date: Joi.string().pattern(/^\w{3}\s\d{1,2},\s\d{4}$/).required().messages({
    'string.pattern.base': 'Date must be in format "Oct 15, 2025"',
    'any.required': 'Interview date is required'
  }),
  interviewer: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Interviewer name must be at least 2 characters',
    'string.max': 'Interviewer name cannot exceed 100 characters',
    'any.required': 'Interviewer name is required'
  }),
  round: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Interview round must be at least 2 characters',
    'string.max': 'Interview round cannot exceed 100 characters',
    'any.required': 'Interview round is required'
  }),
  result: Joi.string().valid('Pass', 'Fail').required().messages({
    'any.only': 'Result must be either Pass or Fail',
    'any.required': 'Interview result is required'
  }),
  feedback: Joi.string().min(10).max(1000).required().messages({
    'string.min': 'Feedback must be at least 10 characters',
    'string.max': 'Feedback cannot exceed 1000 characters',
    'any.required': 'Interview feedback is required'
  })
});

// Query validation
export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).optional().default(1),
  limit: Joi.number().integer().min(1).max(100).optional().default(10),
  search: Joi.string().max(100).optional().allow(''),
  status: Joi.string().valid('Confirmed', 'Pending').optional(),
  position: Joi.string().valid(...POSITIONS).optional()
});

export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.query);
    
    if (error) {
      res.status(400).json({
        error: 'Query validation error',
        code: 'QUERY_VALIDATION_ERROR',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
      return;
    }
    
    // Replace query with validated values
    req.query = value;
    next();
  };
};
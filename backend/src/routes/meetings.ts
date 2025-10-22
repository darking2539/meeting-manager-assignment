import { Router } from 'express';
import { MeetingController } from '../controllers/meetings';
import { authenticateToken, optionalAuth } from '../middleware/auth';
import { 
  validateSchema, 
  validateQuery,
  createMeetingSchema, 
  updateMeetingSchema,
  createInterviewSchema,
  paginationSchema
} from '../middleware/validation';

const router = Router();

// GET /api/meetings - Get all meetings with pagination and filters
router.get(
  '/',
  optionalAuth,
  validateQuery(paginationSchema),
  MeetingController.getAllMeetings
);

// GET /api/meetings/:id - Get meeting by ID
router.get(
  '/:id',
  optionalAuth,
  MeetingController.getMeetingById
);

// POST /api/meetings - Create new meeting
router.post(
  '/',
  authenticateToken,
  validateSchema(createMeetingSchema),
  MeetingController.createMeeting
);

// PUT /api/meetings/:id - Update meeting
router.put(
  '/:id',
  authenticateToken,
  validateSchema(updateMeetingSchema),
  MeetingController.updateMeeting
);

// DELETE /api/meetings/:id - Delete meeting
router.delete(
  '/:id',
  authenticateToken,
  MeetingController.deleteMeeting
);

// GET /api/meetings/:id/interviews - Get interview history for meeting
router.get(
  '/:id/interviews',
  optionalAuth,
  MeetingController.getInterviewHistory
);

// POST /api/meetings/:id/interviews - Add interview history
router.post(
  '/:id/interviews',
  authenticateToken,
  validateSchema(createInterviewSchema),
  MeetingController.addInterviewHistory
);

export default router;
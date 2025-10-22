import { Router } from 'express';
import { AuthController } from '../controllers/auth';
import { validateSchema, loginSchema } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// POST /api/auth/login - User login
router.post('/login', validateSchema(loginSchema), AuthController.login);

// POST /api/auth/logout - User logout  
router.post('/logout', AuthController.logout);

// POST /api/auth/guest - Guest login
router.post('/guest', AuthController.guestLogin);

// GET /api/auth/me - Get current user profile
router.get('/me', authenticateToken, AuthController.me);

export default router;
import { Request, Response } from 'express';
import { AuthService } from '../utils/auth';
import { db } from '../services/database';
import { LoginRequest, LoginResponse } from '../types';

export class AuthController {
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password }: LoginRequest = req.body;

      // Find user by email
      const user = db.getUserByEmail(email);
      if (!user) {
        res.status(401).json({
          error: 'Invalid credentials',
          code: 'INVALID_CREDENTIALS'
        });
        return;
      }

      // Verify password
      const isValidPassword = await AuthService.comparePassword(password, user.password);
      if (!isValidPassword) {
        res.status(401).json({
          error: 'Invalid credentials',
          code: 'INVALID_CREDENTIALS'
        });
        return;
      }

      // Generate token
      const token = AuthService.generateToken({
        id: user.id,
        email: user.email,
        role: user.role
      });

      const response: LoginResponse = {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      };

      res.status(200).json(response);
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    // For JWT, logout is typically handled on the client side
    // by removing the token from storage
    res.status(200).json({
      message: 'Successfully logged out'
    });
  }

  static async me(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      
      if (!userId) {
        res.status(401).json({
          error: 'Not authenticated',
          code: 'NOT_AUTHENTICATED'
        });
        return;
      }

      const user = db.getUserById(userId);
      if (!user) {
        res.status(404).json({
          error: 'User not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }

      res.status(200).json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Get user profile error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  static async guestLogin(req: Request, res: Response): Promise<void> {
    try {
      // Create a temporary guest session
      const guestToken = AuthService.generateToken({
        id: 'guest',
        email: 'guest@example.com',
        role: 'guest'
      });

      res.status(200).json({
        token: guestToken,
        user: {
          id: 'guest',
          email: 'guest@example.com',
          name: 'Guest User',
          role: 'guest'
        }
      });
    } catch (error) {
      console.error('Guest login error:', error);
      res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }
}
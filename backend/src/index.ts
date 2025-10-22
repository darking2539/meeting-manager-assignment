import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth';
import meetingRoutes from './routes/meetings';

// Import middleware
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/meetings', meetingRoutes);

// API documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'Meeting Manager API',
    version: '1.0.0',
    description: 'Backend API for Meeting Manager Application',
    endpoints: {
      auth: {
        'POST /api/auth/login': 'User login',
        'POST /api/auth/logout': 'User logout',
        'POST /api/auth/guest': 'Guest login',
        'GET /api/auth/me': 'Get current user profile'
      },
      meetings: {
        'GET /api/meetings': 'Get all meetings (with pagination and filters)',
        'GET /api/meetings/:id': 'Get meeting by ID',
        'POST /api/meetings': 'Create new meeting (requires auth)',
        'PUT /api/meetings/:id': 'Update meeting (requires auth)',
        'DELETE /api/meetings/:id': 'Delete meeting (requires auth)',
        'GET /api/meetings/:id/interviews': 'Get interview history',
        'POST /api/meetings/:id/interviews': 'Add interview history (requires auth)'
      }
    },
    documentation: 'See README.md for detailed API documentation'
  });
});

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Start server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Meeting Manager API running on port ${PORT}`);
    console.log(`📚 API documentation available at http://localhost:${PORT}/api`);
    console.log(`🏥 Health check at http://localhost:${PORT}/health`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

export default app;
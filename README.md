# Meeting Manager Web Application

## 📱 Application Features
- A user can add a new meeting.
- A user can view a list of meetings with pagination.
- A user can edit a meeting.
- A user can delete a meeting.

## 🚀 Backend Features
- **Authentication System**: JWT-based authentication with login/logout
- **Meeting Management**: Full CRUD operations for meeting scheduling
- **Interview History**: Track interview feedback and progress
- **Pagination & Filtering**: Efficient data retrieval with search and filters
- **Guest Access**: Optional guest login for demo purposes
- **Data Persistence**: JSON file-based database with backup capabilities
- **Type Safety**: Full TypeScript support with comprehensive type definitions
- **API Validation**: Request/response validation using Joi
- **Error Handling**: Centralized error handling with detailed error codes
- **Security**: CORS, Helmet, compression, and rate limiting ready
- **Logging**: Morgan-based HTTP request logging

## Local Setup

### Option 1: Docker (Recommended)
```bash
cd infra/local
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend: http://localhost:5001

### Option 2: Development mode Setup
1. **Backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Frontend** (new terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Default Credentials
- **Username**: `admin@company.com`
- **Password**: `admin123`

## LIVE demo (only allow in period)
- https://mm.abosszz.com
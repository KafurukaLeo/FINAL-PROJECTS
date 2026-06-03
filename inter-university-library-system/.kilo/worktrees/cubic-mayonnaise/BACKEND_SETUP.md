# University Library Management - Backend Integration Guide

## Overview

This frontend application is now fully integrated with the University Library Management backend API. The frontend communicates with a Node.js/Express backend that uses MySQL database.

## Prerequisites

Before starting, ensure you have:
- Node.js (v14 or higher)
- MySQL (v8 or higher)
- npm or yarn package manager

## Backend Setup Instructions

### 1. Clone and Setup Backend Repository

```bash
# Clone the backend repository
git clone <backend-repository-url>
cd backend

# Install dependencies
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the backend root directory:

```env
# Database Configuration
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=university_library

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here_min_32_chars
```

### 3. Create Database and Tables

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE university_library;
EXIT;

# Run schema (from backend directory)
mysql -u root -p university_library < iuls.sql
```

### 4. Start the Backend Server

```bash
# From the backend directory
npm start
# or for development with auto-reload
npm run dev
```

The backend should be running on `http://localhost:5000`

## Frontend Configuration

### 1. Set Environment Variable

In your Next.js frontend project, set the backend API URL in your environment configuration:

**For Development (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

**For Production (.env.production):**
```env
NEXT_PUBLIC_API_URL=https://your-backend-domain.com/api
```

### 2. Verify Connection

Once both backend and frontend are running, test the connection:

1. Navigate to http://localhost:3000 (or your frontend URL)
2. Try to register a new account or login
3. Check browser console for any errors

## API Endpoints Connected

The frontend now communicates with these backend endpoints:

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### Universities
- `GET /api/universities` - Get all universities
- `GET /api/universities/:id` - Get university by ID
- `POST /api/universities` - Create university
- `PUT /api/universities/:id` - Update university

### Books
- `GET /api/books` - Get all books
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create book
- `PUT /api/books/:id` - Update book

### Reviews
- `GET /api/reviews` - Get all reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review

### Notices
- `GET /api/notices` - Get all notices
- `POST /api/notices` - Create notice
- `PUT /api/notices/:id` - Update notice

### Downloads
- `GET /api/downloads` - Get all downloads
- `POST /api/downloads` - Record download

### Roles
- `GET /api/roles` - Get all roles
- `POST /api/roles` - Create role
- `PUT /api/roles/:id` - Update role

### Permissions
- `GET /api/permissions` - Get all permissions
- `POST /api/permissions` - Create permission
- `PUT /api/permissions/:id` - Update permission

## Common Issues and Solutions

### Connection Refused
**Error:** `Backend error: Failed to fetch from http://localhost:5000/api`

**Solution:**
- Verify backend server is running
- Check MYSQL_PORT in backend .env matches your MySQL setup
- Ensure NEXT_PUBLIC_API_URL is correctly set

### Invalid Credentials
**Error:** `Invalid credentials` when trying to login

**Solution:**
- Verify user exists in database
- Check password hashing in backend
- Ensure database connection is working

### CORS Issues
**Error:** `Cross-Origin Request Blocked`

**Solution:**
- Ensure backend has CORS enabled for your frontend origin
- Update backend CORS settings if deploying to production

### Database Connection Failed
**Error:** `Backend error: Connection failed`

**Solution:**
- Verify MySQL is running: `mysql -u root -p`
- Check database credentials in .env
- Verify database exists: `SHOW DATABASES;`

## Database Backup and Management

### Backup Database
```bash
mysqldump -u root -p university_library > backup.sql
```

### Restore Database
```bash
mysql -u root -p university_library < backup.sql
```

## Deploying to Production

### Backend Deployment (Node.js)
1. Set environment variables on your hosting platform
2. Install dependencies: `npm install`
3. Start server: `npm start`

### Frontend Deployment (Vercel/Other)
1. Set `NEXT_PUBLIC_API_URL` to production backend URL
2. Deploy frontend normally

## API Documentation

For complete API documentation, refer to the backend repository's README or the included `University-Library-Management.txt` file.

## Support

For issues or questions:
1. Check the error messages in browser console
2. Review backend server logs
3. Verify database connections
4. Check environment variables are set correctly

---

**Last Updated:** March 2026

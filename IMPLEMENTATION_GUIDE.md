# Student Management System - Implementation Guide

## System Overview

A comprehensive Student Management System with the following features:

### Key Features

1. **Authentication System**
   - Login page for all users (Admin, HOD, Staff, Students)
   - Separate registration for department staff/management
   - Default password system for new students (Student@123)
   - Password reset functionality
   - Role-based access control

2. **Student Registration by Staff**
   - Only staff, HOD, and admins can register new students
   - Students receive default passwords
   - Complete student information collection

3. **Student Dashboard**
   - **Home**: Overview with statistics, quick links, recent notifications
   - **Courses**: View enrolled courses with details
   - **Assessments & Tasks**: Track assignments, quizzes, projects with submission status
   - **Results**: Semester-wise results with SGPA and CGPA calculation
   - **Notifications**: Real-time updates on exams, results, events

4. **Grading System**
   - Automatic grade calculation (A+, A, B+, B, C, D, F)
   - Grade points (10, 9, 8, 7, 6, 5, 0)
   - SGPA (Semester GPA) calculation
   - CGPA (Cumulative GPA) tracking

## Backend Structure

### Models Created/Updated
- ✅ User (updated with password reset fields)
- ✅ Student (updated with additional fields and user link)
- ✅ Course (new)
- ✅ Assessment (new)
- ✅ Task (new)
- ✅ Notification (new)
- ✅ SemesterResult (new)
- ✅ Marks (updated)

### Controllers Created/Updated
- ✅ authController (registerStudent, changePassword, resetPassword)
- ✅ courseController (CRUD operations)
- ✅ assessmentController (CRUD with auto task creation)
- ✅ taskController (submit, grade)
- ✅ notificationController (create, mark as read)
- ✅ resultController (SGPA/CGPA calculation)

### Routes Created
- ✅ /api/auth (register, login, register-student, change-password, reset-password)
- ✅ /api/courses
- ✅ /api/assessments
- ✅ /api/tasks
- ✅ /api/notifications
- ✅ /api/results

## Frontend Components

### Created Components
- ✅ StudentDashboard - Comprehensive student portal
- ✅ StaffRegisterStudent - Staff interface to register students
- ✅ PasswordReset - Password change interface
- ✅ ForgotPassword - Password recovery
- ✅ Updated Login - With default password detection
- ✅ Updated Register - For staff/management only

### Routing
- / - Login page
- /register - Staff/Management registration
- /forgot-password - Password recovery
- /dashboard - Role-based dashboard
- /change-password - Password change (mandatory for default passwords)

## Setup Instructions

### Backend Setup

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file in the backend directory:
   ```env
   MONGO_URI=mongodb://localhost:27017/student_management
   JWT_SECRET=your-secret-key-here
   PORT=5000
   ```

3. **Start MongoDB**
   Make sure MongoDB is running on your system

4. **Run Backend Server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Start Frontend Server**
   ```bash
   npm start
   ```
   The app will open at http://localhost:3000

## Usage Guide

### For Staff/Management

1. **Registration**
   - Go to registration page
   - Select role (Staff/HOD/Admin)
   - Fill in details and register

2. **Register Students**
   - Login to your dashboard
   - Use the "Register New Student" form
   - Fill student details
   - System generates default password: **Student@123**
   - Provide credentials to the student

### For Students

1. **First Login**
   - Use email and default password (Student@123)
   - System will redirect to password change page
   - Must change password before accessing dashboard

2. **Dashboard Features**
   - **Home Tab**: View statistics, pending tasks, CGPA
   - **Courses Tab**: See all enrolled courses
   - **Assessments Tab**: Track assignments and submissions
   - **Results Tab**: View semester results and CGPA
   - **Notifications Tab**: Read important updates

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register staff/management
- POST `/api/auth/login` - Login
- POST `/api/auth/register-student` - Register student (staff only)
- POST `/api/auth/change-password` - Change password
- POST `/api/auth/request-reset` - Request password reset
- POST `/api/auth/reset-password` - Reset password with token

### Courses
- GET `/api/courses` - Get all courses
- POST `/api/courses` - Create course (staff only)
- PUT `/api/courses/:id` - Update course (staff only)
- DELETE `/api/courses/:id` - Delete course (admin/hod only)

### Assessments
- GET `/api/assessments` - Get assessments
- POST `/api/assessments` - Create assessment (staff only)
- PUT `/api/assessments/:id` - Update assessment (staff only)

### Tasks
- GET `/api/tasks` - Get student tasks
- PUT `/api/tasks/:id/submit` - Submit task (student)
- PUT `/api/tasks/:id/grade` - Grade task (staff only)

### Notifications
- GET `/api/notifications` - Get notifications
- POST `/api/notifications` - Create notification (staff only)
- PUT `/api/notifications/:id/read` - Mark as read

### Results
- GET `/api/results` - Get semester results
- GET `/api/results/cgpa/:studentId` - Get CGPA
- POST `/api/results` - Create result (staff only)

## Default Credentials

**Default Student Password**: `Student@123`

You'll need to create initial data:
1. Create departments first
2. Register staff/admin users
3. Staff can then register students

## Grading Scale

| Percentage | Grade | Grade Point |
|------------|-------|-------------|
| 90-100     | A+    | 10          |
| 80-89      | A     | 9           |
| 70-79      | B+    | 8           |
| 60-69      | B     | 7           |
| 50-59      | C     | 6           |
| 40-49      | D     | 5           |
| 0-39       | F     | 0           |

### SGPA Calculation
```
SGPA = Σ(Grade Point × Credits) / Σ(Credits)
```

### CGPA Calculation
```
CGPA = Σ(All Grade Points × Credits) / Σ(All Credits)
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based authorization
- Protected routes on frontend
- Middleware authentication on backend
- Default password flag tracking
- Password reset token expiry (30 minutes)

## Future Enhancements

Potential features to add:
- File upload for assignments
- Attendance tracking integration
- Fee management
- Exam schedule
- Print results as PDF
- Email notifications
- Real-time chat support
- Mobile responsive improvements
- Analytics dashboard for management

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check MONGO_URI in .env

2. **CORS Errors**
   - Backend CORS is configured for http://localhost:3000
   - Update if using different port

3. **JWT Errors**
   - Ensure JWT_SECRET is set in .env
   - Check token expiry

4. **Student Dashboard Not Loading**
   - Ensure student has studentId linked
   - Check that user role is 'student'

## Support

For issues or questions, refer to the code comments or documentation in individual files.

---

**Built with:** Node.js, Express, MongoDB, React, JWT
**Version:** 1.0.0
**Last Updated:** March 2026

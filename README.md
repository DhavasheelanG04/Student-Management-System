# Student Management System

A comprehensive full-stack MERN application for managing students with advanced features including role-based access, student portal with courses, assessments, results tracking, SGPA/CGPA calculation, and notifications.

## 🌟 Features

### Authentication & Authorization
- ✅ Role-based authentication (Admin, HOD, Staff, Student)
- ✅ Separate registration for staff/management
- ✅ Student registration by authorized staff only
- ✅ Default password system for new students
- ✅ Password reset and change functionality
- ✅ JWT-based secure authentication

### Student Portal Dashboard
- 📊 **Home**: Statistics, quick links, recent notifications
- 📚 **Courses**: View enrolled courses with details
- 📝 **Assessments**: Track assignments, quizzes, projects, presentations
- 🎓 **Results**: Semester-wise results with SGPA and CGPA
- 🔔 **Notifications**: Real-time updates and announcements

### Academic Features
- 📖 Course management with credits and syllabus
- 📋 Assessment and task management
- ⭐ Automatic grade calculation (A+ to F)
- 📈 SGPA and CGPA calculation
- 📊 Semester-wise results tracking
- 📅 Attendance tracking
- 💯 Marks management

### Administrative Features
- 👥 Department and section management
- 🏫 Student CRUD operations (staff only)
- 📢 Notification system
- 👨‍🏫 Faculty assignment to courses
- 📋 Task submission and grading

## 🛠 Tech Stack

- **Frontend:** React.js, React Router, Axios, CSS3
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Authentication:** JWT, bcrypt
- **Security:** Password hashing, role-based middleware

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or cloud)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```env
   MONGO_URI=mongodb://localhost:27017/student_management
   JWT_SECRET=your-secret-key-here
   PORT=5000
   ```

4. Start the server:
   ```bash
   npm start
   # or for development
   npm run dev
   ```

5. Load demo data (optional, recommended for quick testing):
   ```bash
   npm run seed
   ```

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open http://localhost:3000 in your browser

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register staff/management
- `POST /api/auth/login` - User login
- `POST /api/auth/register-student` - Register student (staff only)
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/request-reset` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Students
- `GET /api/students` - Get all students
- `POST /api/students` - Create student
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student

### Courses
- `GET /api/courses` - Get courses
- `POST /api/courses` - Create course (staff only)
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Assessments & Tasks
- `GET /api/assessments` - Get assessments
- `POST /api/assessments` - Create assessment (staff only)
- `GET /api/tasks` - Get student tasks
- `PUT /api/tasks/:id/submit` - Submit task
- `PUT /api/tasks/:id/grade` - Grade task (staff only)

### Results
- `GET /api/results` - Get semester results
- `GET /api/results/cgpa/:studentId` - Get CGPA
- `POST /api/results` - Create result (staff only)

### Notifications
- `GET /api/notifications` - Get notifications
- `POST /api/notifications` - Create notification (staff only)
- `PUT /api/notifications/:id/read` - Mark as read

### Other Endpoints
- `GET /api/departments` - Department management
- `GET /api/attendance` - Attendance management
- `GET /api/marks` - Marks management

## 🗄 Database Schema

### Core Models
- **Users**: name, email, password, role, department, section, studentId, isDefaultPassword
- **Students**: name, email, rollNumber, department, section, year, semester, cgpa, userId
- **Departments**: name, code, hod, sections
- **Courses**: code, name, credits, department, semester, faculty, syllabus
- **Assessments**: title, course, type, dueDate, totalMarks, department
- **Tasks**: student, assessment, submissionStatus, marksObtained, feedback
- **SemesterResult**: student, semester, courses[], sgpa, cgpa, status
- **Notifications**: title, message, type, recipient, department
- **Attendance**: student, subject, date, status, markedBy
- **Marks**: student, course, semester, marks, totalMarks

## 🎓 Grading System

| Percentage | Grade | Grade Point |
|------------|-------|-------------|
| 90-100     | A+    | 10          |
| 80-89      | A     | 9           |
| 70-79      | B+    | 8           |
| 60-69      | B     | 7           |
| 50-59      | C     | 6           |
| 40-49      | D     | 5           |
| 0-39       | F     | 0           |

**SGPA** = Σ(Grade Point × Credits) / Σ(Credits)  
**CGPA** = Total Grade Points / Total Credits (all semesters)

## 🚀 Usage

### For Staff/Management
1. Register using the staff registration page
2. Login to access the dashboard
3. Register new students using the "Register Student" form
4. Default password for new students: **Student@123**
5. Create courses, assessments, and notifications
6. Grade student submissions

### For Students
1. Login with email and default password
2. Change password on first login (mandatory)
3. Access dashboard to view:
   - Enrolled courses
   - Pending and completed tasks
   - Semester results with SGPA/CGPA
   - Notifications and updates
4. Submit assignments and track progress

## 🔐 Default Credentials

**Default Student Password**: `Student@123`

Students must change this password on first login.

### Demo Login Set (after running `npm run seed`)

- Admin: `admin@sms.local` / `Admin@123`
- HOD: `hod.cse@sms.local` / `Hod@123`
- Staff: `staff.ece@sms.local` / `Staff@123`
- Student: `ananya.cse@sms.local` / `Student@123`

## 📖 Documentation

For detailed implementation guide, see [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Built with ❤️ for educational institutions

---

**Version:** 1.0.0  
**Last Updated:** March 2026
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
const API = axios.create({ baseURL: API_BASE_URL });

// Auth
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);
export const registerStudent = (data) => API.post('/auth/register-student', data);
export const changePassword = (data) => API.post('/auth/change-password', data);
export const requestPasswordReset = (data) => API.post('/auth/request-reset', data);
export const resetPassword = (data) => API.post('/auth/reset-password', data);

// Students
export const getStudents = (params) => API.get('/students', { params });
export const createStudent = (data) => API.post('/students', data);
export const updateStudent = (id, data) => API.put(`/students/${id}`, data);
export const deleteStudent = (id) => API.delete(`/students/${id}`);

// Departments
export const getDepartments = () => API.get('/departments');
export const createDepartment = (data) => API.post('/departments', data);

// Attendance
export const getAttendance = (params) => API.get('/attendance', { params });
export const markAttendance = (data) => API.post('/attendance', data);

// Marks
export const getMarks = (params) => API.get('/marks', { params });
export const addMarks = (data) => API.post('/marks', data);

// Courses
export const getCourses = (params) => API.get('/courses', { params });
export const getCourse = (id) => API.get(`/courses/${id}`);
export const createCourse = (data) => API.post('/courses', data);
export const updateCourse = (id, data) => API.put(`/courses/${id}`, data);
export const deleteCourse = (id) => API.delete(`/courses/${id}`);

// Assessments
export const getAssessments = (params) => API.get('/assessments', { params });
export const getAssessment = (id) => API.get(`/assessments/${id}`);
export const createAssessment = (data) => API.post('/assessments', data);
export const updateAssessment = (id, data) => API.put(`/assessments/${id}`, data);
export const deleteAssessment = (id) => API.delete(`/assessments/${id}`);

// Tasks
export const getTasks = (params) => API.get('/tasks', { params });
export const getTask = (id) => API.get(`/tasks/${id}`);
export const submitTask = (id, data) => API.put(`/tasks/${id}/submit`, data);
export const gradeTask = (id, data) => API.put(`/tasks/${id}/grade`, data);

// Notifications
export const getNotifications = (params) => API.get('/notifications', { params });
export const getNotification = (id) => API.get(`/notifications/${id}`);
export const createNotification = (data) => API.post('/notifications', data);
export const markNotificationAsRead = (id) => API.put(`/notifications/${id}/read`);
export const deleteNotification = (id) => API.delete(`/notifications/${id}`);

// Results
export const getResults = (params) => API.get('/results', { params });
export const getStudentCGPA = (studentId) => API.get(`/results/cgpa/${studentId || ''}`);
export const createResult = (data) => API.post('/results', data);
export const updateResult = (id, data) => API.put(`/results/${id}`, data);

export default API; 
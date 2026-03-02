import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getCourses, getTasks, getNotifications, getResults, getStudentCGPA, markNotificationAsRead } from '../services/api';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('home');
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [results, setResults] = useState([]);
  const [cgpaData, setCgpaData] = useState({ cgpa: 0, semesterResults: [] });
  const [loading, setLoading] = useState(false);

  const loadDashboardData = useCallback(async () => {
    if (!user || !user.studentId) return;
    setLoading(true);
    try {
      const [coursesRes, tasksRes, notificationsRes, resultsRes, cgpaRes] = await Promise.all([
        getCourses({
          department: user.department,
          semester: user.studentId?.semester
        }),
        getTasks(),
        getNotifications(),
        getResults(),
        getStudentCGPA()
      ]);

      setCourses(coursesRes.data);
      setTasks(tasksRes.data);
      setNotifications(notificationsRes.data);
      setResults(resultsRes.data);
      setCgpaData(cgpaRes.data);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleNotificationClick = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);
      loadDashboardData();
    } catch (err) {
      console.error('Failed to mark notification as read');
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const getExpectedResultDate = (semesterNumber, currentSemester) => {
    const isCurrentSemester = semesterNumber === currentSemester;
    const expectedDate = new Date();
    expectedDate.setDate(expectedDate.getDate() + (isCurrentSemester ? 21 : 7));
    return expectedDate;
  };

  const renderHome = () => (
    <div className="student-home">
      <div className="welcome-section">
        <h2>Welcome, {user?.name}!</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>{courses.length}</h3>
            <p>Enrolled Courses</p>
          </div>
          <div className="stat-card">
            <h3>{tasks.filter(t => t.submissionStatus === 'pending').length}</h3>
            <p>Pending Tasks</p>
          </div>
          <div className="stat-card">
            <h3>{cgpaData.cgpa}</h3>
            <p>CGPA</p>
          </div>
          <div className="stat-card">
            <h3>{notifications.filter(n => !n.isRead?.includes(user.id)).length}</h3>
            <p>Unread Notifications</p>
          </div>
        </div>
      </div>

      <div className="quick-links">
        <h3>Quick Access</h3>
        <div className="quick-link-grid">
          <button onClick={() => setActiveTab('courses')} className="quick-link-btn">
            📚 My Courses
          </button>
          <button onClick={() => setActiveTab('assessments')} className="quick-link-btn">
            📝 Assessments
          </button>
          <button onClick={() => setActiveTab('results')} className="quick-link-btn">
            📊 Results
          </button>
          <button onClick={() => setActiveTab('notifications')} className="quick-link-btn">
            🔔 Notifications
          </button>
        </div>
      </div>

      <div className="recent-activity">
        <h3>Recent Notifications</h3>
        <div className="notification-list">
          {notifications.slice(0, 5).map(notif => (
            <div key={notif._id} className={`notification-item ${notif.isRead?.includes(user.id) ? 'read' : 'unread'}`}>
              <div className="notif-icon">{getNotificationIcon(notif.type)}</div>
              <div className="notif-content">
                <h4>{notif.title}</h4>
                <p>{notif.message}</p>
                <span className="notif-date">{new Date(notif.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCourses = () => (
    <div className="courses-section">
      <h2>My Courses</h2>
      <div className="courses-grid">
        {courses.map(course => (
          <div key={course._id} className="course-card">
            <div className="course-header">
              <h3>{course.name}</h3>
              <span className="course-code">{course.code}</span>
            </div>
            <div className="course-details">
              <p><strong>Credits:</strong> {course.credits}</p>
              <p><strong>Faculty:</strong> {course.faculty?.name || 'TBA'}</p>
              <p><strong>Department:</strong> {course.department?.name}</p>
              {course.description && <p className="course-desc">{course.description}</p>}
            </div>
          </div>
        ))}
        {courses.length === 0 && <p className="no-data">No courses enrolled yet.</p>}
      </div>
    </div>
  );

  const renderAssessments = () => (
    <div className="assessments-section">
      <h2>My Assessments & Tasks</h2>
      
      <div className="assessment-filter">
        <button className="filter-btn active">All</button>
        <button className="filter-btn">Pending</button>
        <button className="filter-btn">Submitted</button>
        <button className="filter-btn">Graded</button>
      </div>

      <div className="tasks-list">
        {tasks.map(task => (
          <div key={task._id} className={`task-card status-${task.submissionStatus}`}>
            <div className="task-header">
              <h3>{task.assessment?.title}</h3>
              <span className={`status-badge ${task.submissionStatus}`}>
                {task.submissionStatus}
              </span>
            </div>
            <div className="task-details">
              <p><strong>Course:</strong> {task.assessment?.course?.name}</p>
              <p><strong>Type:</strong> {task.assessment?.type}</p>
              <p><strong>Due Date:</strong> {new Date(task.assessment?.dueDate).toLocaleDateString()}</p>
              {task.assessment?.description && <p>{task.assessment.description}</p>}
              {task.marksObtained !== undefined && (
                <p className="marks"><strong>Marks:</strong> {task.marksObtained}/{task.assessment?.totalMarks}</p>
              )}
              {task.feedback && <p className="feedback"><strong>Feedback:</strong> {task.feedback}</p>}
            </div>
            <div className="task-actions">
              {task.submissionStatus === 'pending' && (
                <button className="submit-btn-small">Submit Work</button>
              )}
              <button className="view-btn">View Details</button>
            </div>
          </div>
        ))}
        {tasks.length === 0 && <p className="no-data">No assessments available.</p>}
      </div>
    </div>
  );

  const renderResults = () => {
    const currentSemesterFromProfile = Number(user?.studentId?.semester) || 0;
    const maxSemesterFromResults = results.reduce((max, result) => Math.max(max, Number(result.semester) || 0), 0);
    const totalSemestersToShow = Math.max(currentSemesterFromProfile, maxSemesterFromResults);

    const resultBySemester = new Map(
      results.map((result) => [Number(result.semester), result])
    );

    const semesterTimeline = Array.from({ length: totalSemestersToShow }, (_, index) => {
      const semesterNumber = index + 1;
      const releasedResult = resultBySemester.get(semesterNumber);

      if (releasedResult) {
        return {
          semesterNumber,
          yearNumber: releasedResult.year || Math.ceil(semesterNumber / 2),
          isReleased: true,
          result: releasedResult
        };
      }

      const expectedResultDate = getExpectedResultDate(semesterNumber, currentSemesterFromProfile);
      const isCurrentSemester = semesterNumber === currentSemesterFromProfile;

      return {
        semesterNumber,
        yearNumber: Math.ceil(semesterNumber / 2),
        isReleased: false,
        status: isCurrentSemester ? 'not-released' : 'pending',
        statusLabel: isCurrentSemester ? 'Result Not Released' : 'Result Pending',
        statusMessage: isCurrentSemester
          ? `Current semester result is under evaluation. Expected update: ${formatDate(expectedResultDate)}`
          : `Result has not been published yet. Expected update: ${formatDate(expectedResultDate)}`
      };
    });

    return (
      <div className="results-section">
        <h2>Academic Results</h2>

        <div className="cgpa-summary">
          <div className="cgpa-card">
            <h3>Cumulative GPA</h3>
            <div className="cgpa-value">{cgpaData.cgpa}</div>
            <p>Total Credits: {cgpaData.totalCredits}</p>
          </div>
        </div>

        <div className="semester-results">
          <h3>Semester-wise Results (Previous to Current)</h3>
          {semesterTimeline.map((semesterItem) => (
            <div key={semesterItem.semesterNumber} className="semester-card">
              <div className="semester-header">
                <h4>Semester {semesterItem.semesterNumber} - Year {semesterItem.yearNumber}</h4>
                <div className="semester-stats">
                  {semesterItem.isReleased ? (
                    <>
                      <span className="sgpa">SGPA: {semesterItem.result.sgpa}</span>
                      <span className={`status ${semesterItem.result.status}`}>{semesterItem.result.status}</span>
                    </>
                  ) : (
                    <span className={`status ${semesterItem.status}`}>{semesterItem.statusLabel}</span>
                  )}
                </div>
              </div>

              {semesterItem.isReleased ? (
                <table className="results-table">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Credits</th>
                      <th>Marks</th>
                      <th>Grade</th>
                      <th>Grade Point</th>
                    </tr>
                  </thead>
                  <tbody>
                    {semesterItem.result.courses.map((course, idx) => (
                      <tr key={idx}>
                        <td>{course.course?.name || 'N/A'}</td>
                        <td>{course.credits}</td>
                        <td>{course.marksObtained}/{course.totalMarks}</td>
                        <td><span className={`grade grade-${course.grade}`}>{course.grade}</span></td>
                        <td>{course.gradePoint}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="result-status-panel">
                  <p>{semesterItem.statusMessage}</p>
                </div>
              )}
            </div>
          ))}

          {totalSemestersToShow === 0 && <p className="no-data">No semester data available yet.</p>}
        </div>
      </div>
    );
  };

  const renderNotifications = () => (
    <div className="notifications-section">
      <h2>Notifications</h2>
      <div className="notifications-list">
        {notifications.map(notif => (
          <div 
            key={notif._id} 
            className={`notification-card ${notif.isRead?.includes(user.id) ? 'read' : 'unread'}`}
            onClick={() => handleNotificationClick(notif._id)}
          >
            <div className="notif-header">
              <div className="notif-icon-large">{getNotificationIcon(notif.type)}</div>
              <div className="notif-title-section">
                <h3>{notif.title}</h3>
                <span className="notif-type">{notif.type}</span>
              </div>
              <span className="notif-date">{new Date(notif.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="notif-message">{notif.message}</p>
            {notif.createdBy && (
              <p className="notif-author">By: {notif.createdBy.name}</p>
            )}
          </div>
        ))}
        {notifications.length === 0 && <p className="no-data">No notifications.</p>}
      </div>
    </div>
  );

  const getNotificationIcon = (type) => {
    const icons = {
      general: '📢',
      exam: '📝',
      result: '📊',
      attendance: '📅',
      fee: '💳',
      event: '🎉'
    };
    return icons[type] || '📢';
  };

  if (loading && courses.length === 0) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="student-dashboard">
      <div className="dashboard-header">
        <h1>Student Portal</h1>
        <div className="user-info">
          <span>{user?.name}</span>
          <span className="user-role">Student</span>
        </div>
      </div>

      <div className="dashboard-nav">
        <button 
          className={activeTab === 'home' ? 'active' : ''} 
          onClick={() => setActiveTab('home')}
        >
          🏠 Home
        </button>
        <button 
          className={activeTab === 'courses' ? 'active' : ''} 
          onClick={() => setActiveTab('courses')}
        >
          📚 Courses
        </button>
        <button 
          className={activeTab === 'assessments' ? 'active' : ''} 
          onClick={() => setActiveTab('assessments')}
        >
          📝 Assessments
        </button>
        <button 
          className={activeTab === 'results' ? 'active' : ''} 
          onClick={() => setActiveTab('results')}
        >
          📊 Results
        </button>
        <button 
          className={activeTab === 'notifications' ? 'active' : ''} 
          onClick={() => setActiveTab('notifications')}
        >
          🔔 Notifications
          {notifications.filter(n => !n.isRead?.includes(user.id)).length > 0 && (
            <span className="badge">{notifications.filter(n => !n.isRead?.includes(user.id)).length}</span>
          )}
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'courses' && renderCourses()}
        {activeTab === 'assessments' && renderAssessments()}
        {activeTab === 'results' && renderResults()}
        {activeTab === 'notifications' && renderNotifications()}
      </div>
    </div>
  );
};

export default StudentDashboard;

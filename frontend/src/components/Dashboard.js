import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import StudentDashboard from './StudentDashboard';
import StaffRegisterStudent from './StaffRegisterStudent';

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  if (!user) return <div>Loading...</div>;

  switch (user.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'hod':
      return <HodDashboard />;
    case 'staff':
      return <StaffDashboard />;
    case 'student':
      return <StudentDashboard />;
    default:
      return <div>Invalid role</div>;
  }
};

const AdminDashboard = () => (
  <div style={{ padding: '40px' }}>
    <h1>Admin Dashboard</h1>
    <p>Welcome to the Admin Panel</p>
    <StaffRegisterStudent />
  </div>
);

const HodDashboard = () => (
  <div style={{ padding: '40px' }}>
    <h1>HOD Dashboard</h1>
    <p>Welcome to the HOD Panel</p>
    <StaffRegisterStudent />
  </div>
);

const StaffDashboard = () => (
  <div style={{ padding: '40px' }}>
    <h1>Staff Dashboard</h1>
    <p>Welcome to the Staff Panel</p>
    <StaffRegisterStudent />
  </div>
);

export default Dashboard;
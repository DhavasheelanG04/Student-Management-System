import React, { useState } from 'react';
import { changePassword } from '../services/api';
import { useNavigate } from 'react-router-dom';
import './PasswordReset.css';

const PasswordReset = ({ isDefaultPassword }) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      setMessage('New passwords do not match');
      return;
    }

    if (formData.newPassword.length < 6) {
      setMessage('Password must be at least 6 characters');
      return;
    }

    try {
      await changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });
      setMessage('Password changed successfully!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      setMessage('Failed to change password: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  return (
    <div className="password-reset">
      <div className="password-reset-card">
        {isDefaultPassword && (
          <div className="warning-banner">
            <h3>⚠️ Default Password Detected</h3>
            <p>For security reasons, please change your default password.</p>
          </div>
        )}
        
        <h2>Change Password</h2>
        
        {message && (
          <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              required
              placeholder="Enter current password"
            />
          </div>

          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              required
              placeholder="Enter new password (min 6 characters)"
            />
          </div>

          <div className="form-group">
            <label>Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              placeholder="Confirm new password"
            />
          </div>

          <button type="submit" className="submit-btn">Change Password</button>
          {!isDefaultPassword && (
            <button 
              type="button" 
              className="cancel-btn" 
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default PasswordReset;

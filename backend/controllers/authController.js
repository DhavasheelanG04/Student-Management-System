const User = require('../models/User');
const Student = require('../models/Student');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Default password for new students
const DEFAULT_PASSWORD = 'Student@123';

exports.register = async (req, res) => {
  const { name, email, password, role, department, section } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ 
      name, 
      email, 
      password: hashedPassword, 
      role, 
      department, 
      section,
      isDefaultPassword: false 
    });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Staff/Admin can register students with default password
exports.registerStudent = async (req, res) => {
  const { name, email, rollNumber, department, section, year, semester, phone, address, dateOfBirth, bloodGroup, parentName, parentPhone } = req.body;
  
  try {
    // Check if requester is staff, hod, or admin
    if (!['staff', 'hod', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Only staff/management can register students' });
    }

    // Create student record
    const student = new Student({
      name,
      email,
      rollNumber,
      department,
      section,
      year,
      semester,
      phone,
      address,
      dateOfBirth,
      bloodGroup,
      parentName,
      parentPhone
    });
    await student.save();

    // Create user account with default password
    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: 'student',
      department,
      section,
      studentId: student._id,
      isDefaultPassword: true
    });
    await user.save();

    // Update student with userId
    student.userId = user._id;
    await student.save();

    res.status(201).json({ 
      message: 'Student registered successfully',
      student,
      defaultPassword: DEFAULT_PASSWORD
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email }).populate('department').populate('studentId');
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '24h' });
    
    res.json({ 
      token, 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        studentId: user.studentId,
        isDefaultPassword: user.isDefaultPassword
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Change password (for students resetting default password)
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

    // Update password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.isDefaultPassword = false;
    user.lastPasswordChange = new Date();
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Request password reset
exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.passwordResetExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
    await user.save();

    // In production, send email with reset link
    // For now, return token (in production, never expose this)
    res.json({ 
      message: 'Password reset token generated',
      resetToken // Remove this in production
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Reset password with token
exports.resetPassword = async (req, res) => {
  const { resetToken, newPassword } = req.body;
  
  try {
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired reset token' });

    // Update password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.isDefaultPassword = false;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.lastPasswordChange = new Date();
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
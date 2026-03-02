const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.id).populate('department').populate('studentId');
    if (!user) return res.status(401).json({ message: 'User not found' });
    
    req.user = {
      id: user._id,
      role: user.role,
      department: user.department?._id,
      studentId: user.studentId?._id
    };
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

const roleAuth = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied' });
  }
  next();
};

module.exports = auth;
module.exports.auth = auth;
module.exports.roleAuth = roleAuth;
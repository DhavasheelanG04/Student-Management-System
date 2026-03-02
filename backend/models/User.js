const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'hod', 'staff', 'student'], required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  section: { type: String },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' }, // for student role
  isDefaultPassword: { type: Boolean, default: true }, // Flag to track if user is using default password
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date },
  lastPasswordChange: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
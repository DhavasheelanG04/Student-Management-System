const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['general', 'exam', 'result', 'attendance', 'fee', 'event'], default: 'general' },
  recipient: { type: String, enum: ['all', 'students', 'staff', 'specific'], default: 'all' },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  semester: { type: Number },
  year: { type: Number },
  specificUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isRead: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiryDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);

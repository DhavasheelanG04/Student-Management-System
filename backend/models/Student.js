const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  rollNumber: { type: String, required: true, unique: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  section: { type: String, required: true },
  year: { type: Number, required: true },
  semester: { type: Number, required: true },
  phone: { type: String },
  address: { type: String },
  dateOfBirth: { type: Date },
  bloodGroup: { type: String },
  parentName: { type: String },
  parentPhone: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Link to User account
  cgpa: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive', 'graduated', 'suspended'], default: 'active' },
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
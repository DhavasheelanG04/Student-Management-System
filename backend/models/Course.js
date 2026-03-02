const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  credits: { type: Number, required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  semester: { type: Number, required: true },
  year: { type: Number, required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  description: { type: String },
  syllabus: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);

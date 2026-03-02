const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  subject: { type: String, required: true },
  semester: { type: Number, required: true },
  year: { type: Number, required: true },
  examType: { type: String, enum: ['internal', 'semester', 'assignment', 'quiz'], required: true },
  marks: { type: Number, required: true, min: 0, max: 100 },
  totalMarks: { type: Number, required: true },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Marks', marksSchema);
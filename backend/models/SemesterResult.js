const mongoose = require('mongoose');

const semesterResultSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  semester: { type: Number, required: true },
  year: { type: Number, required: true },
  academicYear: { type: String, required: true }, // e.g., "2025-2026"
  courses: [{
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    grade: { type: String }, // A+, A, B+, B, C, D, F
    gradePoint: { type: Number }, // 10, 9, 8, 7, 6, 5, 0
    credits: { type: Number },
    marksObtained: { type: Number },
    totalMarks: { type: Number }
  }],
  sgpa: { type: Number }, // Semester GPA
  totalCredits: { type: Number },
  status: { type: String, enum: ['pass', 'fail', 'pending'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('SemesterResult', semesterResultSchema);

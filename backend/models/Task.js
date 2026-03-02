const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  assessment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true },
  submissionStatus: { type: String, enum: ['pending', 'submitted', 'late', 'graded'], default: 'pending' },
  submissionDate: { type: Date },
  marksObtained: { type: Number },
  feedback: { type: String },
  attachments: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);

const Attendance = require('../models/Attendance');

exports.getAttendance = async (req, res) => {
  try {
    const { student, date, subject } = req.query;
    let filter = {};
    if (student) filter.student = student;
    if (date) filter.date = date;
    if (subject) filter.subject = subject;
    const attendance = await Attendance.find(filter).populate('student markedBy');
    res.json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markAttendance = async (req, res) => {
  const attendance = new Attendance({ ...req.body, markedBy: req.user.id });
  try {
    await attendance.save();
    res.status(201).json(attendance);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!attendance) return res.status(404).json({ message: 'Attendance not found' });
    res.json(attendance);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
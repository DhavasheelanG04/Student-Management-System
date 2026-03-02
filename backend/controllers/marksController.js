const Marks = require('../models/Marks');

exports.getMarks = async (req, res) => {
  try {
    const { student, subject, examType } = req.query;
    let filter = {};
    if (student) filter.student = student;
    if (subject) filter.subject = subject;
    if (examType) filter.examType = examType;
    const marks = await Marks.find(filter).populate('student addedBy');
    res.json(marks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addMarks = async (req, res) => {
  const marks = new Marks({ ...req.body, addedBy: req.user.id });
  try {
    await marks.save();
    res.status(201).json(marks);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateMarks = async (req, res) => {
  try {
    const marks = await Marks.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!marks) return res.status(404).json({ message: 'Marks not found' });
    res.json(marks);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
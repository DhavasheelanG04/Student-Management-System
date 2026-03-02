const Task = require('../models/Task');

exports.getTasks = async (req, res) => {
  try {
    const { student, assessment, status } = req.query;
    let filter = {};
    
    // If student user is logged in, only show their tasks
    if (req.user.role === 'student' && req.user.studentId) {
      filter.student = req.user.studentId;
    } else if (student) {
      filter.student = student;
    }
    
    if (assessment) filter.assessment = assessment;
    if (status) filter.submissionStatus = status;
    
    const tasks = await Task.find(filter)
      .populate('student')
      .populate({
        path: 'assessment',
        populate: { path: 'course' }
      });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('student')
      .populate({
        path: 'assessment',
        populate: { path: 'course' }
      });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    
    // Students can only view their own tasks
    if (req.user.role === 'student' && task.student._id.toString() !== req.user.studentId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.submitTask = async (req, res) => {
  try {
    const { attachments } = req.body;
    const task = await Task.findById(req.params.id);
    
    if (!task) return res.status(404).json({ message: 'Task not found' });
    
    // Students can only submit their own tasks
    if (req.user.role === 'student' && task.student.toString() !== req.user.studentId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    task.submissionStatus = 'submitted';
    task.submissionDate = new Date();
    if (attachments) task.attachments = attachments;
    
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.gradeTask = async (req, res) => {
  try {
    if (!['staff', 'hod', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const { marksObtained, feedback } = req.body;
    const task = await Task.findById(req.params.id);
    
    if (!task) return res.status(404).json({ message: 'Task not found' });
    
    task.marksObtained = marksObtained;
    task.feedback = feedback;
    task.submissionStatus = 'graded';
    
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

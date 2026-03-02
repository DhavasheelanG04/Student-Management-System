const Assessment = require('../models/Assessment');
const Task = require('../models/Task');
const Student = require('../models/Student');

exports.getAssessments = async (req, res) => {
  try {
    const { course, department, semester, year } = req.query;
    let filter = {};
    if (course) filter.course = course;
    if (department) filter.department = department;
    if (semester) filter.semester = semester;
    if (year) filter.year = year;
    
    const assessments = await Assessment.find(filter)
      .populate('course')
      .populate('department')
      .populate('createdBy');
    res.json(assessments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAssessment = async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id)
      .populate('course')
      .populate('department')
      .populate('createdBy');
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' });
    res.json(assessment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createAssessment = async (req, res) => {
  try {
    if (!['staff', 'hod', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const assessment = new Assessment({
      ...req.body,
      createdBy: req.user.id
    });
    await assessment.save();
    
    // Create tasks for all students in the department/semester
    const students = await Student.find({
      department: assessment.department,
      semester: assessment.semester,
      year: assessment.year
    });
    
    const tasks = students.map(student => ({
      student: student._id,
      assessment: assessment._id,
      submissionStatus: 'pending'
    }));
    
    await Task.insertMany(tasks);
    
    res.status(201).json(assessment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateAssessment = async (req, res) => {
  try {
    if (!['staff', 'hod', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const assessment = await Assessment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' });
    res.json(assessment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteAssessment = async (req, res) => {
  try {
    if (!['staff', 'hod', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const assessment = await Assessment.findByIdAndDelete(req.params.id);
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' });
    
    // Delete associated tasks
    await Task.deleteMany({ assessment: req.params.id });
    
    res.json({ message: 'Assessment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

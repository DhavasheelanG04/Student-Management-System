const SemesterResult = require('../models/SemesterResult');
const Student = require('../models/Student');

// Helper function to calculate grade and grade points
const calculateGrade = (percentage) => {
  if (percentage >= 90) return { grade: 'A+', gradePoint: 10 };
  if (percentage >= 80) return { grade: 'A', gradePoint: 9 };
  if (percentage >= 70) return { grade: 'B+', gradePoint: 8 };
  if (percentage >= 60) return { grade: 'B', gradePoint: 7 };
  if (percentage >= 50) return { grade: 'C', gradePoint: 6 };
  if (percentage >= 40) return { grade: 'D', gradePoint: 5 };
  return { grade: 'F', gradePoint: 0 };
};

// Helper function to calculate SGPA
const calculateSGPA = (courses) => {
  let totalCredits = 0;
  let totalPoints = 0;
  
  courses.forEach(course => {
    totalCredits += course.credits;
    totalPoints += course.gradePoint * course.credits;
  });
  
  return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
};

exports.getResults = async (req, res) => {
  try {
    const { student, semester, year } = req.query;
    let filter = {};
    
    // Students can only view their own results
    if (req.user.role === 'student' && req.user.studentId) {
      filter.student = req.user.studentId;
    } else if (student) {
      filter.student = student;
    }
    
    if (semester) filter.semester = semester;
    if (year) filter.year = year;
    
    const results = await SemesterResult.find(filter)
      .populate('student')
      .populate('courses.course')
      .sort({ year: -1, semester: -1 });
    
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStudentCGPA = async (req, res) => {
  try {
    const studentId = req.params.studentId || req.user.studentId;
    
    const results = await SemesterResult.find({ student: studentId });
    
    let totalCredits = 0;
    let totalPoints = 0;
    
    results.forEach(result => {
      result.courses.forEach(course => {
        totalCredits += course.credits;
        totalPoints += course.gradePoint * course.credits;
      });
    });
    
    const cgpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
    
    // Update student's CGPA
    await Student.findByIdAndUpdate(studentId, { cgpa });
    
    res.json({ 
      cgpa,
      totalCredits,
      semesterResults: results
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createResult = async (req, res) => {
  try {
    if (!['staff', 'hod', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const { student, semester, year, academicYear, courses } = req.body;
    
    // Calculate grades and grade points for each course
    const processedCourses = courses.map(course => {
      const percentage = (course.marksObtained / course.totalMarks) * 100;
      const { grade, gradePoint } = calculateGrade(percentage);
      return {
        ...course,
        grade,
        gradePoint
      };
    });
    
    const sgpa = calculateSGPA(processedCourses);
    const totalCredits = processedCourses.reduce((sum, course) => sum + course.credits, 0);
    const hasFailed = processedCourses.some(course => course.grade === 'F');
    
    const result = new SemesterResult({
      student,
      semester,
      year,
      academicYear,
      courses: processedCourses,
      sgpa,
      totalCredits,
      status: hasFailed ? 'fail' : 'pass'
    });
    
    await result.save();
    
    // Update student's CGPA
    const allResults = await SemesterResult.find({ student });
    let allCredits = 0;
    let allPoints = 0;
    
    allResults.forEach(res => {
      res.courses.forEach(course => {
        allCredits += course.credits;
        allPoints += course.gradePoint * course.credits;
      });
    });
    
    const cgpa = allCredits > 0 ? (allPoints / allCredits).toFixed(2) : 0;
    await Student.findByIdAndUpdate(student, { cgpa });
    
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateResult = async (req, res) => {
  try {
    if (!['staff', 'hod', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const { courses } = req.body;
    
    // Recalculate grades if marks are updated
    if (courses) {
      const processedCourses = courses.map(course => {
        const percentage = (course.marksObtained / course.totalMarks) * 100;
        const { grade, gradePoint } = calculateGrade(percentage);
        return {
          ...course,
          grade,
          gradePoint
        };
      });
      
      req.body.courses = processedCourses;
      req.body.sgpa = calculateSGPA(processedCourses);
      req.body.totalCredits = processedCourses.reduce((sum, course) => sum + course.credits, 0);
      req.body.status = processedCourses.some(course => course.grade === 'F') ? 'fail' : 'pass';
    }
    
    const result = await SemesterResult.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!result) return res.status(404).json({ message: 'Result not found' });
    
    res.json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

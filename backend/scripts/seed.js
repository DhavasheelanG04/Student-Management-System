const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');
const Student = require('../models/Student');
const Department = require('../models/Department');
const Course = require('../models/Course');
const Assessment = require('../models/Assessment');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const SemesterResult = require('../models/SemesterResult');
const Marks = require('../models/Marks');
const Attendance = require('../models/Attendance');

const DEFAULT_PASSWORDS = {
  admin: 'Admin@123',
  hod: 'Hod@123',
  staff: 'Staff@123',
  student: 'Student@123'
};

const calculateGrade = (percentage) => {
  if (percentage >= 90) return { grade: 'A+', gradePoint: 10 };
  if (percentage >= 80) return { grade: 'A', gradePoint: 9 };
  if (percentage >= 70) return { grade: 'B+', gradePoint: 8 };
  if (percentage >= 60) return { grade: 'B', gradePoint: 7 };
  if (percentage >= 50) return { grade: 'C', gradePoint: 6 };
  if (percentage >= 40) return { grade: 'D', gradePoint: 5 };
  return { grade: 'F', gradePoint: 0 };
};

const calculateSgpa = (courseRows) => {
  const totalCredits = courseRows.reduce((sum, course) => sum + course.credits, 0);
  const totalGradePoints = courseRows.reduce((sum, course) => sum + (course.gradePoint * course.credits), 0);
  if (!totalCredits) return 0;
  return Number((totalGradePoints / totalCredits).toFixed(2));
};

const createSemesterResult = (studentId, semester, year, academicYear, courseMarks) => {
  const courses = courseMarks.map((courseMark) => {
    const percentage = (courseMark.marksObtained / courseMark.totalMarks) * 100;
    const graded = calculateGrade(percentage);
    return {
      course: courseMark.course,
      credits: courseMark.credits,
      marksObtained: courseMark.marksObtained,
      totalMarks: courseMark.totalMarks,
      grade: graded.grade,
      gradePoint: graded.gradePoint
    };
  });

  const sgpa = calculateSgpa(courses);
  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
  const status = courses.some((c) => c.grade === 'F') ? 'fail' : 'pass';

  return {
    student: studentId,
    semester,
    year,
    academicYear,
    courses,
    sgpa,
    totalCredits,
    status
  };
};

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI not found in environment. Add it to backend/.env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  await Task.deleteMany({});
  await Assessment.deleteMany({});
  await Marks.deleteMany({});
  await Attendance.deleteMany({});
  await SemesterResult.deleteMany({});
  await Notification.deleteMany({});
  await Course.deleteMany({});
  await Student.deleteMany({});
  await User.deleteMany({});
  await Department.deleteMany({});

  const [adminHash, hodHash, staffHash, studentHash] = await Promise.all([
    bcrypt.hash(DEFAULT_PASSWORDS.admin, 10),
    bcrypt.hash(DEFAULT_PASSWORDS.hod, 10),
    bcrypt.hash(DEFAULT_PASSWORDS.staff, 10),
    bcrypt.hash(DEFAULT_PASSWORDS.student, 10)
  ]);

  const [cseDept, eceDept] = await Department.create([
    {
      name: 'Computer Science and Engineering',
      code: 'CSE',
      sections: ['A', 'B']
    },
    {
      name: 'Electronics and Communication Engineering',
      code: 'ECE',
      sections: ['A']
    }
  ]);

  const adminUser = await User.create({
    name: 'System Admin',
    email: 'admin@sms.local',
    password: adminHash,
    role: 'admin',
    isDefaultPassword: false,
    lastPasswordChange: new Date()
  });

  const cseHod = await User.create({
    name: 'Dr. Meera Rao',
    email: 'hod.cse@sms.local',
    password: hodHash,
    role: 'hod',
    department: cseDept._id,
    isDefaultPassword: false,
    lastPasswordChange: new Date()
  });

  const eceStaff = await User.create({
    name: 'Prof. Arjun Nair',
    email: 'staff.ece@sms.local',
    password: staffHash,
    role: 'staff',
    department: eceDept._id,
    section: 'A',
    isDefaultPassword: false,
    lastPasswordChange: new Date()
  });

  cseDept.hod = cseHod._id;
  await cseDept.save();

  const studentsRaw = [
    {
      name: 'Ananya Sharma',
      email: 'ananya.cse@sms.local',
      rollNumber: 'CSE23A001',
      department: cseDept._id,
      section: 'A',
      year: 2,
      semester: 3,
      phone: '9000000001',
      bloodGroup: 'A+',
      parentName: 'Ramesh Sharma',
      parentPhone: '9888888801'
    },
    {
      name: 'Rahul Verma',
      email: 'rahul.cse@sms.local',
      rollNumber: 'CSE23A002',
      department: cseDept._id,
      section: 'A',
      year: 2,
      semester: 3,
      phone: '9000000002',
      bloodGroup: 'B+',
      parentName: 'Suman Verma',
      parentPhone: '9888888802'
    },
    {
      name: 'Kiran Reddy',
      email: 'kiran.ece@sms.local',
      rollNumber: 'ECE23A001',
      department: eceDept._id,
      section: 'A',
      year: 2,
      semester: 3,
      phone: '9000000003',
      bloodGroup: 'O+',
      parentName: 'Lakshmi Reddy',
      parentPhone: '9888888803'
    }
  ];

  const students = [];
  const studentUsers = [];

  for (const row of studentsRaw) {
    const student = await Student.create(row);
    const user = await User.create({
      name: row.name,
      email: row.email,
      password: studentHash,
      role: 'student',
      department: row.department,
      section: row.section,
      studentId: student._id,
      isDefaultPassword: true
    });

    student.userId = user._id;
    await student.save();

    students.push(student);
    studentUsers.push(user);
  }

  const courses = await Course.create([
    {
      code: 'CSE301',
      name: 'Data Structures and Algorithms',
      credits: 4,
      department: cseDept._id,
      semester: 3,
      year: 2,
      faculty: cseHod._id,
      description: 'Core DSA concepts and problem solving'
    },
    {
      code: 'CSE303',
      name: 'Database Management Systems',
      credits: 4,
      department: cseDept._id,
      semester: 3,
      year: 2,
      faculty: cseHod._id,
      description: 'Relational databases, SQL, normalization'
    },
    {
      code: 'ECE305',
      name: 'Digital Signal Processing',
      credits: 3,
      department: eceDept._id,
      semester: 3,
      year: 2,
      faculty: eceStaff._id,
      description: 'Signals, systems, transforms and filtering'
    }
  ]);

  const upcomingDate = new Date();
  upcomingDate.setDate(upcomingDate.getDate() + 7);

  const assessments = await Assessment.create([
    {
      title: 'DSA Assignment 1',
      course: courses[0]._id,
      type: 'assignment',
      description: 'Implement linked list and stack operations',
      dueDate: upcomingDate,
      totalMarks: 100,
      department: cseDept._id,
      semester: 3,
      year: 2,
      createdBy: cseHod._id
    },
    {
      title: 'DBMS Quiz 1',
      course: courses[1]._id,
      type: 'quiz',
      description: 'ER model, schema design, SQL basics',
      dueDate: upcomingDate,
      totalMarks: 30,
      department: cseDept._id,
      semester: 3,
      year: 2,
      createdBy: cseHod._id
    },
    {
      title: 'DSP Lab Task 1',
      course: courses[2]._id,
      type: 'lab',
      description: 'Discrete signal sampling and plotting',
      dueDate: upcomingDate,
      totalMarks: 50,
      department: eceDept._id,
      semester: 3,
      year: 2,
      createdBy: eceStaff._id
    }
  ]);

  const tasks = [];
  for (const assessment of assessments) {
    const relevantStudents = students.filter(
      (student) => student.department.toString() === assessment.department.toString()
    );

    relevantStudents.forEach((student) => {
      tasks.push({
        student: student._id,
        assessment: assessment._id,
        submissionStatus: 'pending'
      });
    });
  }
  await Task.insertMany(tasks);

  await Notification.create([
    {
      title: 'Mid-Sem Examination Schedule',
      message: 'Mid-sem exams start next Monday. Check portal for hall allocations.',
      type: 'exam',
      recipient: 'students',
      createdBy: adminUser._id
    },
    {
      title: 'Project Demo Week',
      message: 'Final year project demo week will begin from 15th March.',
      type: 'event',
      recipient: 'all',
      createdBy: adminUser._id
    },
    {
      title: 'CSE Attendance Alert',
      message: 'Students below 75% attendance must meet class advisor this week.',
      type: 'attendance',
      recipient: 'specific',
      department: cseDept._id,
      semester: 3,
      year: 2,
      createdBy: cseHod._id
    }
  ]);

  const cseSemResult1 = createSemesterResult(students[0]._id, 2, 1, '2025-2026', [
    { course: courses[0]._id, credits: 4, marksObtained: 86, totalMarks: 100 },
    { course: courses[1]._id, credits: 4, marksObtained: 79, totalMarks: 100 }
  ]);

  const cseSemResult2 = createSemesterResult(students[1]._id, 2, 1, '2025-2026', [
    { course: courses[0]._id, credits: 4, marksObtained: 74, totalMarks: 100 },
    { course: courses[1]._id, credits: 4, marksObtained: 82, totalMarks: 100 }
  ]);

  const eceSemResult = createSemesterResult(students[2]._id, 2, 1, '2025-2026', [
    { course: courses[2]._id, credits: 3, marksObtained: 91, totalMarks: 100 }
  ]);

  const results = await SemesterResult.create([cseSemResult1, cseSemResult2, eceSemResult]);

  const studentCgpaMap = new Map();
  results.forEach((result) => {
    const curr = studentCgpaMap.get(result.student.toString()) || [];
    curr.push(result);
    studentCgpaMap.set(result.student.toString(), curr);
  });

  for (const student of students) {
    const studentResults = studentCgpaMap.get(student._id.toString()) || [];
    let totalCredits = 0;
    let weightedSum = 0;

    studentResults.forEach((result) => {
      result.courses.forEach((course) => {
        totalCredits += course.credits;
        weightedSum += course.gradePoint * course.credits;
      });
    });

    const cgpa = totalCredits ? Number((weightedSum / totalCredits).toFixed(2)) : 0;
    student.cgpa = cgpa;
    await student.save();
  }

  await Marks.create([
    {
      student: students[0]._id,
      course: courses[0]._id,
      subject: courses[0].name,
      semester: 3,
      year: 2,
      examType: 'internal',
      marks: 24,
      totalMarks: 30,
      addedBy: cseHod._id
    },
    {
      student: students[1]._id,
      course: courses[1]._id,
      subject: courses[1].name,
      semester: 3,
      year: 2,
      examType: 'quiz',
      marks: 26,
      totalMarks: 30,
      addedBy: cseHod._id
    },
    {
      student: students[2]._id,
      course: courses[2]._id,
      subject: courses[2].name,
      semester: 3,
      year: 2,
      examType: 'internal',
      marks: 27,
      totalMarks: 30,
      addedBy: eceStaff._id
    }
  ]);

  console.log('\nSeed completed successfully. Demo credentials:\n');
  console.log('ADMIN   -> admin@sms.local      / ' + DEFAULT_PASSWORDS.admin);
  console.log('HOD     -> hod.cse@sms.local    / ' + DEFAULT_PASSWORDS.hod);
  console.log('STAFF   -> staff.ece@sms.local  / ' + DEFAULT_PASSWORDS.staff);
  console.log('STUDENT -> ananya.cse@sms.local / ' + DEFAULT_PASSWORDS.student);
  console.log('STUDENT -> rahul.cse@sms.local  / ' + DEFAULT_PASSWORDS.student);
  console.log('STUDENT -> kiran.ece@sms.local  / ' + DEFAULT_PASSWORDS.student);
  console.log('');
};

run()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  });

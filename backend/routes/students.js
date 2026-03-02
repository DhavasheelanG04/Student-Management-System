const express = require('express');
const { getStudents, getStudent, createStudent, updateStudent, deleteStudent } = require('../controllers/studentController');
const { auth, roleAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, getStudents);
router.get('/:id', auth, getStudent);
router.post('/', auth, roleAuth(['admin', 'hod', 'staff']), createStudent);
router.put('/:id', auth, roleAuth(['admin', 'hod', 'staff']), updateStudent);
router.delete('/:id', auth, roleAuth(['admin', 'hod']), deleteStudent);

module.exports = router;
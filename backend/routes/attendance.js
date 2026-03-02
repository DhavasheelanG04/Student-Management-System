const express = require('express');
const { getAttendance, markAttendance, updateAttendance } = require('../controllers/attendanceController');
const { auth, roleAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, getAttendance);
router.post('/', auth, roleAuth(['staff']), markAttendance);
router.put('/:id', auth, roleAuth(['staff']), updateAttendance);

module.exports = router;
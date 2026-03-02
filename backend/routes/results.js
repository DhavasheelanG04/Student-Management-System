const express = require('express');
const router = express.Router();
const { getResults, getStudentCGPA, createResult, updateResult } = require('../controllers/resultController');
const auth = require('../middleware/auth');

router.get('/', auth, getResults);
router.get('/cgpa/:studentId?', auth, getStudentCGPA);
router.post('/', auth, createResult);
router.put('/:id', auth, updateResult);

module.exports = router;

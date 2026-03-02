const express = require('express');
const router = express.Router();
const { getAssessments, getAssessment, createAssessment, updateAssessment, deleteAssessment } = require('../controllers/assessmentController');
const auth = require('../middleware/auth');

router.get('/', auth, getAssessments);
router.get('/:id', auth, getAssessment);
router.post('/', auth, createAssessment);
router.put('/:id', auth, updateAssessment);
router.delete('/:id', auth, deleteAssessment);

module.exports = router;

const express = require('express');
const { getMarks, addMarks, updateMarks } = require('../controllers/marksController');
const { auth, roleAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, getMarks);
router.post('/', auth, roleAuth(['staff']), addMarks);
router.put('/:id', auth, roleAuth(['staff']), updateMarks);

module.exports = router;
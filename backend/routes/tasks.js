const express = require('express');
const router = express.Router();
const { getTasks, getTask, submitTask, gradeTask } = require('../controllers/taskController');
const auth = require('../middleware/auth');

router.get('/', auth, getTasks);
router.get('/:id', auth, getTask);
router.put('/:id/submit', auth, submitTask);
router.put('/:id/grade', auth, gradeTask);

module.exports = router;

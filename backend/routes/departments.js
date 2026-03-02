const express = require('express');
const { getDepartments, createDepartment, updateDepartment, deleteDepartment } = require('../controllers/departmentController');
const { auth, roleAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, getDepartments);
router.post('/', auth, roleAuth(['admin']), createDepartment);
router.put('/:id', auth, roleAuth(['admin']), updateDepartment);
router.delete('/:id', auth, roleAuth(['admin']), deleteDepartment);

module.exports = router;
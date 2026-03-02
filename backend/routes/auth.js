const express = require('express');
const { register, login, registerStudent, changePassword, requestPasswordReset, resetPassword } = require('../controllers/authController');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/register-student', auth, registerStudent);
router.post('/change-password', auth, changePassword);
router.post('/request-reset', requestPasswordReset);
router.post('/reset-password', resetPassword);

module.exports = router;
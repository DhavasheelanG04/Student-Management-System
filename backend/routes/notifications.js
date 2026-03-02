const express = require('express');
const router = express.Router();
const { getNotifications, getNotification, createNotification, markAsRead, deleteNotification } = require('../controllers/notificationController');
const auth = require('../middleware/auth');

router.get('/', auth, getNotifications);
router.get('/:id', auth, getNotification);
router.post('/', auth, createNotification);
router.put('/:id/read', auth, markAsRead);
router.delete('/:id', auth, deleteNotification);

module.exports = router;

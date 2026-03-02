const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  try {
    let filter = {};
    
    // Filter based on user role
    if (req.user.role === 'student') {
      const user = req.user;
      filter.$or = [
        { recipient: 'all' },
        { recipient: 'students' },
        { specificUsers: user.id },
        { 
          recipient: 'specific',
          department: user.department,
          semester: { $exists: false }
        }
      ];
    }
    
    const notifications = await Notification.find(filter)
      .populate('department')
      .populate('createdBy')
      .sort({ createdAt: -1 });
    
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id)
      .populate('department')
      .populate('createdBy');
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createNotification = async (req, res) => {
  try {
    if (!['staff', 'hod', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const notification = new Notification({
      ...req.body,
      createdBy: req.user.id
    });
    await notification.save();
    res.status(201).json(notification);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    
    if (!notification.isRead.includes(req.user.id)) {
      notification.isRead.push(req.user.id);
      await notification.save();
    }
    
    res.json(notification);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    if (!['hod', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    res.json({ message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

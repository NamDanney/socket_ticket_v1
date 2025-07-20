const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');

// @route   GET api/notifications
// @desc    Lấy tất cả thông báo chưa đọc của người dùng
// @access  Private
router.get('/', authMiddleware, notificationController.getUnreadNotifications);

module.exports = router;
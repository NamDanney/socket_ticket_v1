const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');

// @route   GET api/notifications
// @desc    Lấy tất cả thông báo của người dùng
// @access  Private
router.get('/', authMiddleware, notificationController.getAllNotifications);

// @route   GET api/notifications/unread
// @desc    Lấy tất cả thông báo chưa đọc của người dùng
// @access  Private
router.get('/unread', authMiddleware, notificationController.getUnreadNotifications);

// @route   POST api/notifications/mark-as-read
// @desc    Đánh dấu tất cả thông báo là đã đọc
// @access  Private
router.post('/mark-as-read', authMiddleware, notificationController.markAllAsRead);

// @route   DELETE api/notifications/:id
// @desc    Xóa một thông báo cụ thể
// @access  Private
router.delete('/:id', authMiddleware, notificationController.deleteNotification);

// @route   DELETE api/notifications/read/all
// @desc    Xóa tất cả thông báo đã đọc
// @access  Private
router.delete('/read/all', authMiddleware, notificationController.deleteAllReadNotifications);

module.exports = router;
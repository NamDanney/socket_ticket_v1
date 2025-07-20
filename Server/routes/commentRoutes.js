const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/authMiddleware');

// @route   GET api/comments/ticket/:ticketId
// @desc    Lấy tất cả bình luận của một ticket
// @access  Private
router.get('/ticket/:ticketId', authMiddleware, commentController.getCommentsByTicketId);

// @route   POST api/comments/ticket/:ticketId
// @desc    Tạo một bình luận mới cho ticket
// @access  Private
router.post('/ticket/:ticketId', authMiddleware, commentController.createComment);

module.exports = router;
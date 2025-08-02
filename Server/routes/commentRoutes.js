const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs'); // Thêm module 'fs'
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// --- Cấu hình Multer để lưu file ảnh chat ---
// Đảm bảo thư mục uploads tồn tại
const uploadDir = path.join(__dirname, '../public/uploads/chat_attachments');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Đảm bảo thư mục này tồn tại
    cb(null, uploadDir); // Sử dụng đường dẫn đã được kiểm tra
  },
  filename: (req, file, cb) => {
    cb(null, `chat-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Chỉ cho phép tải lên file ảnh!'), false);
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 } // Giới hạn 5MB mỗi file
});

// @route   GET api/comments/ticket/:ticketId
// @desc    Lấy tất cả bình luận của một ticket
// @access  Private
router.get('/ticket/:ticketId', authMiddleware, commentController.getComments);

// @route   POST api/comments/ticket/:ticketId
// @desc    Tạo một bình luận mới cho ticket (có thể kèm file)
// @access  Private
router.post(
  '/ticket/:ticketId', 
  authMiddleware, 
  upload.array('attachments', 5), // Tên field là 'attachments', tối đa 5 file
  commentController.createComment
);

// @route   POST api/comments/ticket/:ticketId/clear
// @desc    Xóa lịch sử trò chuyện cho người dùng hiện tại
// @access  Private
router.post('/ticket/:ticketId/clear', authMiddleware, commentController.clearChatHistoryForUser);

// @route   DELETE api/comments/ticket/:ticketId
// @desc    Xóa TOÀN BỘ bình luận của một ticket
// @access  Private (chỉ Admin)
router.delete('/ticket/:ticketId', authMiddleware, checkRole(['Admin']), commentController.deleteAllCommentsForTicket);

// @route   DELETE api/comments/:id
// @desc    Xóa một bình luận
// @access  Private (chỉ tác giả hoặc Admin)
router.delete('/:id', authMiddleware, commentController.deleteComment);

module.exports = router;
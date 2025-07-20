const db = require('../config/db');

// Lấy tất cả thông báo chưa đọc của người dùng
exports.getUnreadNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const sql = 'SELECT * FROM notifications WHERE user_id = ? AND is_read = FALSE ORDER BY created_at DESC';
    const [notifications] = await db.query(sql, [userId]);
    res.json(notifications);
  } catch (error) {
    console.error('Lỗi khi lấy thông báo:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};
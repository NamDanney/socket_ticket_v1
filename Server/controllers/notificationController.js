const db = require('../config/db');

// Lấy TẤT CẢ thông báo của người dùng (cả đã đọc và chưa đọc)
exports.getAllNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 50 } = req.query; // Giới hạn số lượng thông báo trả về
    
    const sql = `
      SELECT * FROM notifications 
      WHERE user_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `;
    const [notifications] = await db.query(sql, [userId, parseInt(limit)]);
    res.json(notifications);
  } catch (error) {
    console.error('Lỗi khi lấy thông báo:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy chỉ thông báo chưa đọc (giữ nguyên để backward compatibility)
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

// Đánh dấu tất cả thông báo là đã đọc
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const sql = 'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE';
    await db.query(sql, [userId]);
    res.json({ message: 'Đã đánh dấu tất cả là đã đọc.' });
  } catch (error) {
    console.error('Lỗi khi đánh dấu đã đọc:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa một thông báo cụ thể
exports.deleteNotification = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    // Kiểm tra xem thông báo có thuộc về user này không
    const [notification] = await db.query(
      'SELECT * FROM notifications WHERE notification_id = ? AND user_id = ?', 
      [id, userId]
    );
    
    if (notification.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy thông báo hoặc bạn không có quyền xóa.' });
    }
    
    await db.query('DELETE FROM notifications WHERE notification_id = ? AND user_id = ?', [id, userId]);
    res.json({ message: 'Xóa thông báo thành công.' });
  } catch (error) {
    console.error('Lỗi khi xóa thông báo:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa tất cả thông báo đã đọc
exports.deleteAllReadNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    await db.query('DELETE FROM notifications WHERE user_id = ? AND is_read = TRUE', [userId]);
    res.json({ message: 'Đã xóa tất cả thông báo đã đọc.' });
  } catch (error) {
    console.error('Lỗi khi xóa thông báo đã đọc:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};
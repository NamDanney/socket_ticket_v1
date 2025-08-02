const db = require('../config/db');

// Middleware để kiểm tra vai trò người dùng
const checkRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id; // Lấy từ authMiddleware

      // Lấy role_id của người dùng từ bảng user_roles
      const [userRoleRows] = await db.query('SELECT role_id FROM user_roles WHERE user_id = ?', [userId]);

      if (userRoleRows.length === 0) {
        return res.status(403).json({ message: 'Forbidden: Bạn không có vai trò nào được gán.' });
      }

      const roleId = userRoleRows[0].role_id;

      // Lấy role_name từ bảng roles
      const [roleRows] = await db.query('SELECT role_name FROM roles WHERE role_id = ?', [roleId]);

      if (roleRows.length === 0) {
        return res.status(403).json({ message: 'Forbidden: Vai trò không hợp lệ.' });
      }

      const roleName = roleRows[0].role_name;

      // Kiểm tra xem vai trò của người dùng có nằm trong danh sách được phép không
      if (allowedRoles.includes(roleName)) {
        next(); // Cho phép đi tiếp
      } else {
        res.status(403).json({ message: 'Forbidden: Bạn không có quyền thực hiện hành động này.' });
      }
    } catch (error) {
      console.error('Lỗi kiểm tra vai trò:', error);
      res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
    }
  };
};

module.exports = { checkRole };
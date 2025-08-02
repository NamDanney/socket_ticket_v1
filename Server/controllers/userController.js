const db = require('../config/db');

// Lấy danh sách user và vai trò
exports.getAllUsersWithRoles = async (req, res) => {
  try {
    const sql = `
      SELECT u.user_id, u.username, u.email, u.full_name, u.is_active, r.role_name
      FROM users u
      LEFT JOIN user_roles ur ON u.user_id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.role_id
      ORDER BY u.user_id ASC
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Lỗi lấy danh sách user:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Gán vai trò cho user
exports.assignRole = async (req, res) => {
  try {
    const { user_id, role_id } = req.body;
    // Xóa tất cả vai trò cũ của user
    await db.query('DELETE FROM user_roles WHERE user_id = ?', [user_id]);
    // Thêm vai trò mới
    await db.query('INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES (?, ?, ?)', [user_id, role_id, req.user.id]);
    res.json({ message: 'Cập nhật vai trò thành công.' });
  } catch (error) {
    console.error('Lỗi gán vai trò:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy danh sách tất cả role
exports.getAllRoles = async (req, res) => {
  try {
    const [roles] = await db.query('SELECT * FROM roles');
    res.json(roles);
  } catch (error) {
    console.error('Lỗi lấy roles:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    // Xóa user_roles trước
    await db.query('DELETE FROM user_roles WHERE user_id = ?', [id]);
    // Xóa customers trước (nếu có)
    await db.query('DELETE FROM customers WHERE user_id = ?', [id]);
    // Sau đó mới xóa user
    await db.query('DELETE FROM users WHERE user_id = ?', [id]);
    res.json({ message: 'Xóa user thành công.' });
  } catch (error) {
    console.error('Lỗi xóa user:', error);
    res.status(500).json({ message: error.sqlMessage || 'Lỗi máy chủ nội bộ' });
  }
};

// Sửa user
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, email } = req.body;
    await db.query('UPDATE users SET full_name = ?, email = ? WHERE user_id = ?', [full_name, email, id]);
    res.json({ message: 'Cập nhật user thành công.' });
  } catch (error) {
    console.error('Lỗi cập nhật user:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Thêm user (Admin tạo user mới)
exports.createUser = async (req, res) => {
  try {
    const { username, email, password, full_name } = req.body;
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const [result] = await db.query(
      'INSERT INTO users (username, email, password_hash, full_name) VALUES (?, ?, ?, ?)',
      [username, email, password_hash, full_name]
    );
    res.json({ message: 'Tạo user thành công.', user_id: result.insertId });
  } catch (error) {
    console.error('Lỗi tạo user:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
}

// Cập nhật trạng thái hoạt động của user
exports.updateUserActiveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    await db.query('UPDATE users SET is_active = ? WHERE user_id = ?', [is_active, id]);
    res.json({ message: 'Cập nhật trạng thái hoạt động thành công.' });
  } catch (error) {
    console.error('Lỗi cập nhật trạng thái hoạt động:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy thông tin user hiện tại
exports.getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await require('../models/userModel').findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy user.' });
    }
    // Trả về các trường cần thiết
    res.json({
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      is_active: user.is_active
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};


const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const db = require('../config/db');
const { sendOtpEmail } = require('../utils/mailer'); // Import mailer

// --- BƯỚC 1: GỬI OTP ĐĂNG KÝ ---
exports.sendRegistrationOtp = async (req, res) => {
  try {
    const { email, username } = req.body;

    // 1. Kiểm tra email hoặc username đã tồn tại chưa
    const existingUserByEmail = await User.findByEmail(email);
    if (existingUserByEmail) {
      return res.status(409).json({ message: 'Email đã được sử dụng.' });
    }
    const existingUserByUsername = await User.findByUsername(username);
    if (existingUserByUsername) {
      return res.status(409).json({ message: 'Tên đăng nhập đã tồn tại.' });
    }

    // 2. Tạo và lưu OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires_at = new Date(Date.now() + 5 * 60 * 1000); // Hết hạn sau 5 phút

    // Xóa OTP cũ của email này nếu có
    await db.query('DELETE FROM user_otps WHERE email = ?', [email]);
    // Thêm OTP mới
    await db.query('INSERT INTO user_otps (email, otp, expires_at) VALUES (?, ?, ?)', [email, otp, expires_at]);

    // 3. Gửi email chứa OTP
    await sendOtpEmail(email, otp);

    res.json({ message: `Một mã OTP đã được gửi đến ${email}. Vui lòng kiểm tra hộp thư của bạn.` });

  } catch (error) {
    console.error('Lỗi khi gửi OTP:', error);
    res.status(500).json({ message: 'Không thể gửi mã OTP. Vui lòng thử lại.' });
  }
};


// --- BƯỚC 2: XÁC THỰC OTP VÀ HOÀN TẤT ĐĂNG KÝ ---
exports.register = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { username, email, password, full_name, otp } = req.body;

    // 1. Xác thực OTP
    const [otpRows] = await db.query(
      'SELECT * FROM user_otps WHERE email = ? AND otp = ? AND used = FALSE AND expires_at > NOW()',
      [email, otp]
    );

    if (otpRows.length === 0) {
      return res.status(400).json({ message: 'Mã OTP không hợp lệ hoặc đã hết hạn.' });
    }

    // --- Bắt đầu Transaction để đảm bảo toàn vẹn dữ liệu ---
    await connection.beginTransaction();

    // 2. Băm mật khẩu
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // 3. Tạo người dùng mới
    const newUser = { username, email, password_hash, full_name };
    const userId = await User.create(newUser, connection);

    // 4. Tự động gán vai trò "Customer" (role_id = 4)
    await connection.query('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [userId, 4]);

    // 5. Tự động tạo bản ghi trong bảng `customers`
    await connection.query('INSERT INTO customers (user_id, contact_person) VALUES (?, ?)', [userId, full_name]);
    
    // 6. Đánh dấu OTP đã được sử dụng
    await connection.query('UPDATE user_otps SET used = TRUE WHERE id = ?', [otpRows[0].id]);

    await connection.commit();
    
    res.status(201).json({ message: 'Đăng ký thành công!', userId });

  } catch (error) {
    await connection.rollback();
    console.error('Lỗi đăng ký:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  } finally {
    connection.release();
  }
};


exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body; // Đổi từ 'email' thành 'identifier'

    // 1. Tìm người dùng bằng email hoặc username
    let user;
    // Kiểm tra đơn giản xem identifier có phải là email không
    if (identifier.includes('@')) {
      user = await User.findByEmail(identifier);
    } else {
      user = await User.findByUsername(identifier);
    }

    if (!user) {
      return res.status(401).json({ message: 'Tên đăng nhập/Email hoặc mật khẩu không đúng.' });
    }

    // Học Thêm 
     // **Kiểm tra trạng thái hoạt động**
    if (user.is_active === 0 || user.is_active === false) {
      return res.status(403).json({ message: 'Tài khoản đã bị ngừng hoạt động. Vui lòng liên hệ quản trị viên.' });
    }

    // 2. So sánh mật khẩu
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Tên đăng nhập/Email hoặc mật khẩu không đúng.' });
    }

    // 3. Tạo JWT Token, LẤY THÊM VAI TRÒ
    const [roleRows] = await db.query('SELECT r.role_name FROM roles r JOIN user_roles ur ON r.role_id = ur.role_id WHERE ur.user_id = ?', [user.user_id]);
    const role = roleRows.length > 0 ? roleRows[0].role_name : 'Customer'; // Mặc định là Customer nếu không có vai trò

    const payload = {
      user: {
        id: user.user_id,
        email: user.email,
        full_name: user.full_name,
        role: role, // Thêm vai trò vào payload
        avatar_url: user.avatar_url // Bổ sung avatar_url vào đây
      }
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({
      message: 'Đăng nhập thành công!',
      token,
      user: payload.user
    });
  } catch (error) {
    console.error('Lỗi đăng nhập:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findByEmail(email);

    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);

    const sql = 'UPDATE users SET password_hash = ? WHERE user_id = ?';
    await db.query(sql, [password_hash, user.user_id]);

    res.json({ message: `Mật khẩu cho ${email} đã được cập nhật thành công.` });
  } catch (error) {
    console.error('Lỗi reset mật khẩu:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};
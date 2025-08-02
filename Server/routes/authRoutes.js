const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// @route   POST api/auth/register/send-otp
// @desc    Gửi OTP đăng ký người dùng mới
// @access  Public
router.post('/register/send-otp', authController.sendRegistrationOtp);

// @route   POST api/auth/register
// @desc    Xác thực và đăng ký người dùng mới
// @access  Public
router.post('/register', authController.register);

// @route   POST api/auth/login
// @desc    Đăng nhập người dùng
// @access  Public
router.post('/login', authController.login);

// @route   POST api/auth/reset-password
// @desc    Đặt lại mật khẩu cho user
// @access  Public
router.post('/reset-password', authController.resetPassword);

module.exports = router;
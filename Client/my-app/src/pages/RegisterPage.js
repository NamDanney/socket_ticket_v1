import React, { useState, useEffect, useRef } from 'react'; 
import { Link, useNavigate } from 'react-router-dom';
import authService from '../api/authService';
import '../styles/LoginPage.css'; 

const RegisterPage = () => {
  const [step, setStep] = useState(1); // 1: Form điền thông tin, 2: Form nhập OTP
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
  });
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // --- LOGIC MỚI CHO THÔNG BÁO THÀNH CÔNG ---
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState(5);
  
  // States cho OTP countdown
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const intervalRef = useRef(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (step === 2) {
      intervalRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [step]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);
    try {
      // Sửa lại payload gửi đi, chỉ cần email và username
      const res = await authService.sendOtp({ 
        email: formData.email, 
        username: formData.username 
      });
      setSuccess(res.data.message);
      setStep(2); // Chuyển sang bước nhập OTP
      setCountdown(60); // Reset countdown
      setCanResend(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    setError('');
    setSuccess('');
    setIsLoading(true);
    setCanResend(false);
    try {
      // Sửa lại payload gửi đi, chỉ cần email và username
      const res = await authService.sendOtp({ 
        email: formData.email, 
        username: formData.username 
      });
      setSuccess(res.data.message);
      setCountdown(60); // Reset countdown
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể gửi lại OTP.');
      setCanResend(true); // Cho phép thử lại nếu lỗi
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);
    try {
      const userDataWithOtp = {
        full_name: formData.fullName,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        otp: otp,
      };
      await authService.register(userDataWithOtp);
      
      // Hiển thị modal thành công
      setShowSuccessModal(true);

      // Bắt đầu đếm ngược để chuyển trang
      const redirectInterval = setInterval(() => {
        setRedirectCountdown(prev => {
          if (prev <= 1) {
            clearInterval(redirectInterval);
            navigate('/login');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page-container">
      {/* --- MODAL THÔNG BÁO THÀNH CÔNG --- */}
      {showSuccessModal && (
        <div className="success-modal-overlay">
          <div className="success-modal-content">
            <i className="bi bi-check-circle-fill success-icon"></i>
            <h2 className="fw-bold">Đăng ký thành công!</h2>
            <p className="text-muted">Bạn đã đăng ký tài khoản thành công. Bạn sẽ được chuyển đến trang đăng nhập trong {redirectCountdown} giây.</p>
          </div>
        </div>
      )}

      <div className="card login-card shadow-lg">
        <div className="row g-0">
          <div className="col-md-6 login-branding-section">
            <i className="bi bi-headset icon"></i>
            <h2 className="fw-bold">Hệ thống Hỗ trợ Kỹ thuật</h2>
            <p className="text-white-50">Được phát triển bởi Cú báo Team</p>
          </div>

          <div className="col-md-6 login-form-section">
            {step === 1 && (
              <>
                <div className="text-center mb-4">
                  <h3 className="fw-bold">Tạo tài khoản</h3>
                  <p className="text-muted">Bắt đầu trải nghiệm dịch vụ của chúng tôi</p>
                </div>
                <form onSubmit={handleSendOtp}>
                  {error && <div className="alert alert-danger">{error}</div>}
                  <div className="mb-3">
                    <label htmlFor="fullName" className="form-label">Họ và tên</label>
                    <input type="text" id="fullName" className="form-control" value={formData.fullName} onChange={handleChange} required />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="username" className="form-label">Tên đăng nhập</label>
                    <input type="text" id="username" className="form-control" value={formData.username} onChange={handleChange} required />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input type="email" id="email" className="form-control" value={formData.email} onChange={handleChange} required />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="password" className="form-label">Mật khẩu</label>
                    <div className="input-group">
                      <input type={showPassword ? "text" : "password"} id="password" className="form-control" value={formData.password} onChange={handleChange} required />
                      <span className="input-group-text password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                        <i className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
                      </span>
                    </div>
                  </div>
                  <div className="d-grid mt-4">
                    <button type="submit" className="btn btn-login" disabled={isLoading}>
                      {isLoading ? 'Đang xử lý...' : 'Lấy mã OTP'}
                    </button>
                  </div>
                </form>
              </>
            )}

            {step === 2 && (
              <>
                <div className="text-center mb-4">
                  <h3 className="fw-bold">Xác thực OTP</h3>
                  <p className="text-muted">Một mã OTP đã được gửi đến <strong>{formData.email}</strong></p>
                </div>
                <form onSubmit={handleRegister}>
                  {error && <div className="alert alert-danger">{error}</div>}
                  {success && <div className="alert alert-success">{success}</div>}
                  <div className="mb-3">
                    <label htmlFor="otp" className="form-label">Nhập mã OTP</label>
                    <input type="text" id="otp" className="form-control text-center fs-4" maxLength="6" value={otp} onChange={(e) => setOtp(e.target.value)} required />
                  </div>
                  <div className="d-grid mt-4">
                    <button type="submit" className="btn btn-login" disabled={isLoading || (success && success.startsWith('Đăng ký thành công'))}>
                      {isLoading ? 'Đang xác thực...' : 'Xác nhận và Đăng ký'}
                    </button>
                  </div>
                  <div className="text-center mt-3">
                    <button type="button" className="btn btn-link" onClick={handleResendOtp} disabled={!canResend || isLoading}>
                      {canResend ? 'Gửi lại OTP' : `Gửi lại sau (${countdown}s)`}
                    </button>
                  </div>
                </form>
              </>
            )}

            <div className="text-center mt-4">
              <p className="text-muted">Đã có tài khoản? <Link to="/login" className="login-link fw-bold">Đăng nhập ngay</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
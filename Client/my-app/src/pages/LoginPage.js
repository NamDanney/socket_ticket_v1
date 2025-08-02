import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import '../styles/LoginPage.css'; // Import file CSS mới

const LoginPage = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(identifier, password);
      navigate('/'); // Chuyển hướng đến trang chủ sau khi đăng nhập thành công
    } catch (err) {
      setError(err.response?.data?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.');
    }
  };

  return (
    <div className="login-page-container">
      <div className="card login-card shadow-lg">
        <div className="row g-0">
          {/* Phần branding liên quan đến dự án */}
          <div className="col-md-6 login-branding-section">
            <i className="bi bi-headset icon"></i>
            <h2 className="fw-bold">Hệ thống Hỗ trợ Kỹ thuật</h2>
            <p className="text-white-50">Được phát triển bởi Cú báo Team</p>
          </div>
          
          {/* Phần form đăng nhập */}
          <div className="col-md-6 login-form-section">
            <div className="text-center mb-4">
              <h3 className="fw-bold">Đăng Nhập</h3>
              <p className="text-muted">Chào mừng trở lại!</p>
            </div>

            <form onSubmit={handleLogin}>
              {error && 
                <div className="alert alert-danger d-flex align-items-center" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  <div>{error}</div>
                </div>
              }
              <div className="mb-3">
                <label htmlFor="identifier" className="form-label">Tên đăng nhập hoặc Email</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-person"></i></span>
                  <input
                    type="text"
                    id="identifier"
                    className="form-control"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Nhập email hoặc username"
                    required
                  />
                </div>
              </div>
              <div className="mb-3">
                <label htmlFor="password-input" className="form-label">Mật khẩu</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-lock"></i></span>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password-input"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    required
                  />
                  <span className="input-group-text password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                    <i className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
                  </span>
                </div>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="form-check">
                  <input className="form-check-input" type="checkbox" value="" id="rememberMe" />
                  <label className="form-check-label" htmlFor="rememberMe">
                    Ghi nhớ tôi
                  </label>
                </div>
                <Link to="/forgot-password" className="login-link">Quên mật khẩu?</Link>
              </div>
              <div className="d-grid">
                <button type="submit" className="btn btn-login">Đăng nhập</button>
              </div>
              <div className="text-center mt-4">
                <p className="text-muted">Chưa có tài khoản? <Link to="/register" className="login-link fw-bold">Đăng ký ngay</Link></p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
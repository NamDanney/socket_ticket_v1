import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="site-footer">
            <div className="container">
                <div className="row">
                    {/* Thông tin công ty */}
                    <div className="col-lg-4 col-md-6 mb-4">
                        <div className="footer-section">
                            <h5 className="footer-title">
                                <i className="bi bi-headset me-2"></i>
                                Hỗ Trợ Kỹ Thuật
                            </h5>
                            <p className="footer-description">
                                Hệ thống quản lý và hỗ trợ kỹ thuật chuyên nghiệp.
                            </p>
                            <div className="footer-contact">
                                <p><i className="bi bi-envelope me-2"></i>support@techsupport.com</p>
                                <p><i className="bi bi-telephone me-2"></i>1900-1234</p>
                            </div>
                        </div>
                    </div>

                    {/* Liên kết nhanh */}
                    <div className="col-lg-3 col-md-6 mb-4">
                        <div className="footer-section">
                            <h6 className="footer-subtitle">Liên kết nhanh</h6>
                            <ul className="footer-links">
                                <li><Link to="/">Trang chủ</Link></li>
                                <li><Link to="/create-ticket">Tạo ticket</Link></li>
                                <li><Link to="/login">Đăng nhập</Link></li>
                                <li><Link to="/register">Đăng ký</Link></li>
                            </ul>
                        </div>
                    </div>

                    {/* Hỗ trợ */}
                    <div className="col-lg-3 col-md-6 mb-4">
                        <div className="footer-section">
                            <h6 className="footer-subtitle">Hỗ trợ</h6>
                            <ul className="footer-links">
                                <li><span className="disabled-link">Câu hỏi thường gặp</span></li>
                                <li><span className="disabled-link">Hướng dẫn sử dụng</span></li>
                                <li><span className="disabled-link">Liên hệ</span></li>
                                <li><span className="disabled-link">Điều khoản sử dụng</span></li>
                            </ul>
                        </div>
                    </div>

                    {/* Trạng thái hệ thống */}
                    <div className="col-lg-2 col-md-6 mb-4">
                        <div className="footer-section">
                            <h6 className="footer-subtitle">Trạng thái</h6>
                            <div className="system-status">
                                <div className="status-item">
                                    <span className="status-indicator online"></span>
                                    <span>Hệ thống hoạt động</span>
                                </div>
                                <div className="status-item">
                                    <span className="status-indicator online"></span>
                                    <span>Thời gian phản hồi: &lt; 2 phút</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <hr className="footer-divider" />

                {/* Phần copyright */}
                <div className="row">
                    <div className="col-md-8">
                        <p className="copyright-text">
                            &copy; {currentYear} Hệ thống Hỗ trợ Kỹ thuật. 
                            Được phát triển bởi <strong>Cú báo Team</strong>.
                        </p>
                    </div>
                    <div className="col-md-4 text-md-end">
                        <p className="version-text">
                            Phiên bản 1.0.0
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
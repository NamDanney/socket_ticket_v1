import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useMatch } from 'react-router-dom'; // 1. Thêm useMatch
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext';
import notificationService from '../api/notificationService';
import '../styles/Navbar.css';

const Navbar = () => {
  const { isAuthenticated, user, token, logout } = useContext(AuthContext);
  const socket = useContext(SocketContext);
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [animateBell, setAnimateBell] = useState(false);

  const notificationRef = useRef(null);
  const userMenuRef = useRef(null);

  // 2. Sử dụng useMatch để lấy ticketId từ URL
  const ticketDetailMatch = useMatch('/ticket/:id');
  const ticketId = ticketDetailMatch?.params.id;

  useEffect(() => {
    if (isAuthenticated && user && socket) {
      socket.emit('register_user', user.id);

      const fetchNotifications = async () => {
        try {
          // Lấy tất cả thông báo
          const allResponse = await notificationService.getAllNotifications(token, 20);
          setNotifications(allResponse.data);
          
          // Lấy số lượng thông báo chưa đọc
          const unreadResponse = await notificationService.getUnreadNotifications(token);
          setUnreadCount(unreadResponse.data.length);
        } catch (error) {
          console.error("Không thể tải thông báo:", error);
        }
      };
      fetchNotifications();

      const handleNewNotification = (newNotification) => {
        setNotifications(prev => [newNotification, ...prev.slice(0, 19)]); // Giữ tối đa 20 thông báo
        setUnreadCount(prev => prev + 1);
        setAnimateBell(true);
        setTimeout(() => setAnimateBell(false), 600);
      };
      socket.on('new_notification', handleNewNotification);

      return () => socket.off('new_notification', handleNewNotification);
    }
  }, [isAuthenticated, user, socket, token]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
  };

  const handleNotificationBellClick = async () => {
    const wasOpen = isNotificationOpen;
    setIsNotificationOpen(prev => !prev);
    
    if (!wasOpen && unreadCount > 0) {
      try {
        await notificationService.markAllAsRead(token);
        setUnreadCount(0);
        // Cập nhật trạng thái thông báo trong UI
        setNotifications(prev => prev.map(noti => ({ ...noti, is_read: true })));
      } catch (error) {
        console.error("Lỗi khi đánh dấu đã đọc:", error);
      }
    }
  };

  const handleNotificationItemClick = (notification) => {
    setIsNotificationOpen(false);
    navigate(`/ticket/${notification.ticket_id}`);
  };

  const handleDeleteNotification = async (notificationId, notificationTitle, event) => {
    event.stopPropagation(); // Ngăn không cho click vào notification item
    
    // Hiển thị dialog xác nhận
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa thông báo này không?\n\n"${notificationTitle}"`
    );
    
    if (!confirmed) {
      return; // Người dùng hủy, không thực hiện xóa
    }

    try {
      await notificationService.deleteNotification(token, notificationId);
      // Xóa khỏi UI
      setNotifications(prev => prev.filter(noti => noti.notification_id !== notificationId));
      // Cập nhật số đếm nếu thông báo chưa đọc
      const deletedNotification = notifications.find(n => n.notification_id === notificationId);
      if (deletedNotification && !deletedNotification.is_read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Lỗi khi xóa thông báo:", error);
      alert("Không thể xóa thông báo. Vui lòng thử lại.");
    }
  };

  const handleClearAllRead = async () => {
    // Đếm số thông báo đã đọc
    const readNotificationsCount = notifications.filter(n => n.is_read).length;
    
    if (readNotificationsCount === 0) {
      alert("Không có thông báo đã đọc nào để xóa.");
      return;
    }

    // Hiển thị dialog xác nhận
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa tất cả ${readNotificationsCount} thông báo đã đọc không?\n\nHành động này không thể hoàn tác.`
    );
    
    if (!confirmed) {
      return; // Người dùng hủy, không thực hiện xóa
    }

    try {
      await notificationService.deleteAllReadNotifications(token);
      // Chỉ giữ lại thông báo chưa đọc
      setNotifications(prev => prev.filter(noti => !noti.is_read));
    } catch (error) {
      console.error("Lỗi khi xóa tất cả thông báo đã đọc:", error);
      alert("Không thể xóa thông báo. Vui lòng thử lại.");
    }
  };

  const isAdminOrManager = user && (user.role === 'Admin' || user.role === 'Manager');

  return (
    <div className="navbar-container">
      <nav className="navbar navbar-expand-lg main-navbar-v2">
        <div className="d-flex align-items-center">
          <Link className="navbar-brand" to={isAdminOrManager ? "/" : "/"}>
            <i className="bi bi-headset"></i>
            <span>Hỗ Trợ Kỹ Thuật</span>
          </Link>
        </div>

        <div className="d-flex align-items-center ms-auto">
          {isAuthenticated ? (
            <>
              <div className="notification-wrapper me-3" ref={notificationRef}>
                <button
                  type="button"
                  className={`notification-bell ${animateBell ? 'animate' : ''}`}
                  onClick={handleNotificationBellClick}
                  aria-label="Thông báo"
                >
                  <i className="bi bi-bell"></i>
                  {unreadCount > 0 && (
                    <span className="notification-count">{unreadCount > 99 ? '99+' : unreadCount}</span>
                  )}
                </button>

                {isNotificationOpen && (
                  <div className="notification-dropdown">
                    <div className="notification-header">
                      <h6>Thông báo</h6>
                      <div className="notification-actions">
                        {notifications.some(n => n.is_read) && (
                          <button 
                            className="btn-clear-read"
                            onClick={handleClearAllRead}
                            title="Xóa tất cả đã đọc"
                          >
                            <i className="bi bi-trash3"></i>
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <div className="notification-list">
                      {notifications.length > 0 ? (
                        notifications.map(noti => (
                          <div 
                            key={noti.notification_id} 
                            className={`notification-item ${!noti.is_read ? 'unread' : 'read'}`}
                            onClick={() => handleNotificationItemClick(noti)}
                          >
                            <div className="notification-avatar">
                              <i className="bi bi-chat-dots-fill"></i>
                            </div>
                            <div className="notification-content">
                              <div className="notification-text">
                                <span className="notification-title">{noti.title}</span>
                                <p className="notification-message">{noti.message}</p>
                              </div>
                              <div className="notification-time">
                                {formatTimeAgo(noti.created_at)}
                              </div>
                            </div>
                            <div className="notification-controls">
                              {!noti.is_read && <div className="unread-dot"></div>}
                              <button 
                                className="btn-delete-notification"
                                onClick={(e) => handleDeleteNotification(noti.notification_id, noti.title, e)}
                                title="Xóa thông báo"
                              >
                                <i className="bi bi-x"></i>
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="notification-empty">
                          <i className="bi bi-bell-slash"></i>
                          <p>Không có thông báo nào</p>
                        </div>
                      )}
                    </div>
                    
                    {notifications.length > 0 && (
                      <div className="notification-footer">
                        <button className="view-all-btn">Xem tất cả thông báo</button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="nav-item dropdown" ref={userMenuRef}>
                <button
                  type="button"
                  className="nav-link user-menu-btn btn d-flex align-items-center"
                  onClick={() => setIsUserMenuOpen(prev => !prev)}
                  aria-expanded={isUserMenuOpen}
                >
                  {/* THAY ĐỔI LOGIC HIỂN THỊ AVATAR */}
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt="Avatar" className="user-avatar-img" />
                  ) : (
                    <span className="user-avatar">{user?.full_name?.charAt(0)}</span>
                  )}
                  <span className="d-none d-md-inline ms-2">{user?.full_name}</span>
                </button>
                <ul className={`dropdown-menu dropdown-menu-end ${isUserMenuOpen ? 'show' : ''}`}>
                  {/* Kích hoạt link Hồ sơ */}
                  <li>
                    <Link to="/profile" className="dropdown-item d-flex align-items-center">
                      <i className="bi bi-person-circle me-2"></i>Hồ sơ
                    </Link>
                  </li>
                  
                  {/* THÊM MỤC "TRANG ADMIN" VÀO ĐÂY */}
                  {isAdminOrManager && (
                    <li>
                      <Link to="/admin/dashboard" className="dropdown-item d-flex align-items-center">
                        <i className="bi bi-shield-lock me-2"></i>Trang Admin
                      </Link>
                    </li>
                  )}

                  {/* Chỉ hiển thị mục này khi đang ở trang chi tiết ticket */}
                  {ticketId && (
                    <li>
                      <Link to={`/ticket/${ticketId}`} className="dropdown-item d-flex align-items-center">
                        <i className="bi bi-eye me-2"></i>Xem Ticket
                      </Link>
                    </li>
                  )}

                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <Link to="/login" className="dropdown-item text-danger d-flex align-items-center" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>Đăng xuất
                    </Link>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline-light me-2">Đăng nhập</Link>
              <Link to="/register" className="btn btn-primary">Đăng ký</Link>
            </>
          )}
        </div>
      </nav>
    </div>
  );
};

// Helper function để format thời gian
const formatTimeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Vừa xong';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
  
  return date.toLocaleDateString('vi-VN');
};

export default Navbar;
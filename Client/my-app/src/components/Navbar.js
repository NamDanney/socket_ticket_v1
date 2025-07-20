import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext';
import notificationService from '../api/notificationService';

const Navbar = () => {
  const { isAuthenticated, user, token, logout } = useContext(AuthContext);
  const socket = useContext(SocketContext);
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    // Chỉ thực hiện khi người dùng đã đăng nhập
    if (isAuthenticated && user && socket) {
      // 1. Đăng ký user với socket server để nhận thông báo cá nhân
      socket.emit('register_user', user.id);

      // 2. Lấy các thông báo chưa đọc ban đầu
      const fetchNotifications = async () => {
        try {
          const response = await notificationService.getUnreadNotifications(token);
          setNotifications(response.data);
        } catch (error) {
          console.error("Không thể tải thông báo:", error);
        }
      };
      fetchNotifications();

      // 3. Lắng nghe sự kiện có thông báo mới
      const handleNewNotification = (newNotification) => {
        setNotifications(prev => [newNotification, ...prev]);
      };
      socket.on('new_notification', handleNewNotification);

      // 4. Dọn dẹp
      return () => {
        socket.off('new_notification', handleNewNotification);
      };
    }
  }, [isAuthenticated, user, socket, token]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    background: '#f0f0f0',
    borderBottom: '1px solid #ccc',
  };

  const notificationIconStyle = {
    position: 'relative',
    cursor: 'pointer',
    marginRight: '1rem',
  };

  const badgeStyle = {
    position: 'absolute',
    top: '-5px',
    right: '-10px',
    background: 'red',
    color: 'white',
    borderRadius: '50%',
    padding: '2px 6px',
    fontSize: '0.7em',
  };

  const dropdownStyle = {
    position: 'absolute',
    top: '30px',
    right: '0',
    background: 'white',
    border: '1px solid #ccc',
    borderRadius: '4px',
    width: '300px',
    maxHeight: '400px',
    overflowY: 'auto',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    zIndex: 1000,
  };

  const notificationItemStyle = {
    padding: '10px',
    borderBottom: '1px solid #eee',
    fontSize: '0.9em',
  };

  return (
    <nav style={navStyle}>
      <div>
        <Link to="/">Trang Chủ</Link>
      </div>
      <div>
        {isAuthenticated ? (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={notificationIconStyle} onClick={() => setShowNotifications(!showNotifications)}>
              <span>🔔</span>
              {notifications.length > 0 && (
                <span style={badgeStyle}>{notifications.length}</span>
              )}
              {showNotifications && (
                <div style={dropdownStyle}>
                  {notifications.length > 0 ? (
                    notifications.map(noti => (
                      <div key={noti.notification_id} style={notificationItemStyle}>
                        <Link to={`/ticket/${noti.ticket_id}`} onClick={() => setShowNotifications(false)}>
                          {noti.message}
                        </Link>
                        <div style={{ fontSize: '0.8em', color: '#888' }}>
                          {new Date(noti.created_at).toLocaleString()}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: '10px' }}>Không có thông báo mới.</div>
                  )}
                </div>
              )}
            </div>
            <span>Chào, {user?.full_name}!</span>
            <button onClick={handleLogout} style={{ marginLeft: '1rem' }}>
              Đăng xuất
            </button>
          </div>
        ) : (
          <>
            <Link to="/login" style={{ marginRight: '1rem' }}>
              Đăng nhập
            </Link>
            <Link to="/register">Đăng ký</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const menuItems = [
  { to: '/admin/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/admin/users', icon: 'bi-people-fill', label: 'Quản lý người dùng' },
  { to: '/admin/customers', icon: 'bi-person-vcard', label: 'Quản lý khách hàng' },
  { to: '/admin/tickets', icon: 'bi-ticket-detailed-fill', label: 'Quản lý ticket' },
  { to: '/admin/departments', icon: 'bi-building-fill', label: 'Quản lý phòng ban' },
  { to: '/admin/technicians', icon: 'bi-person-badge-fill', label: 'Quản lý kỹ thuật viên' },
  { to: '/admin/categories', icon: 'bi-list-ul', label: 'Quản lý danh mục' },
  { to: '/admin/sla', icon: 'bi-stopwatch', label: 'Quản lý SLA' },
  { to: '/admin/websocket-sessions', icon: 'bi-plug-fill', label: 'Phiên WebSocket' },
];

const AdminSidebar = ({ user, isCollapsed, toggleSidebar }) => {
  const location = useLocation();

  return (
    <aside className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <ul className="sidebar-nav">
        {menuItems.map(item => (
          <li key={item.to} className="nav-item">
            <Link 
              to={item.to} 
              className={`nav-link ${location.pathname === item.to ? 'active' : ''}`}
              title={isCollapsed ? item.label : ''}
            >
              <i className={`bi ${item.icon}`}></i>
              {!isCollapsed && <span className="nav-label">{item.label}</span>}
            </Link>
          </li>
        ))}
        <li className="nav-item nav-item-divider">
          <Link to="/" className="nav-link">
            <i className="bi bi-arrow-left-circle-fill"></i>
            {!isCollapsed && <span className="nav-label">Quay về trang chủ</span>}
          </Link>
        </li>
      </ul>
      <div className="sidebar-footer">
        {/* --- SỬA LẠI ĐỂ ẨN TOÀN BỘ PROFILE KHI THU GỌN --- */}
        {!isCollapsed && (
          <div className="sidebar-user-profile">
            <img src={user?.avatar_url || '/default-avatar.png'} alt="Avatar" className="sidebar-user-avatar" />
            <div className="sidebar-user-details">
              <span className="sidebar-user-name">{user?.full_name}</span>
              <span className="sidebar-user-role">{user?.role}</span>
            </div>
          </div>
        )}
        <button className="sidebar-toggle-btn" onClick={toggleSidebar} title={isCollapsed ? 'Mở rộng' : 'Thu gọn'}>
          <i className={`bi ${isCollapsed ? 'bi-arrow-right-square-fill' : 'bi-arrow-left-square-fill'}`}></i>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
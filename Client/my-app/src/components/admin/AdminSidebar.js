import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const menuItems = [
  { to: '/', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/admin/user', icon: 'bi-people', label: 'Quản lý người dùng' },
  { to: '/admin/customer', icon: 'bi-person', label: 'Quản lý khách hàng' },
  { to: '/admin/ticket', icon: 'bi-ticket', label: 'Quản lý ticket' },
  { to: '/admin/department', icon: 'bi-building', label: 'Quản lý phòng ban' },
  { to: '/admin/technician', icon: 'bi-person-badge', label: 'Quản lý kỹ thuật viên' },
  { to: '/admin/category', icon: 'bi-list-ul', label: 'Quản lý danh mục vấn đề' },
  { to: '/admin/websocket-sessions', icon: 'bi-plug', label: 'Quản lý phiên WebSocket' },
  
];

const AdminSidebar = ({ user }) => {
  const [show, setShow] = useState(false);
  const location = useLocation();

  return (
    <>
      {/* Hamburger button for mobile */}
      <button
        className="btn btn-primary d-md-none m-2"
        type="button"
        data-bs-toggle="offcanvas"
        data-bs-target="#adminSidebarOffcanvas"
        aria-controls="adminSidebarOffcanvas"
        aria-label="Mở menu"
        onClick={() => setShow(true)}
        style={{ position: 'fixed', zIndex: 1051, top: 10, left: 10 }}
      >
        <i className="bi bi-list"></i>
      </button>

      {/* Offcanvas sidebar for mobile */}
      <div
        className={`offcanvas offcanvas-start d-md-none bg-dark text-white`}
        tabIndex="-1"
        id="adminSidebarOffcanvas"
        aria-labelledby="adminSidebarLabel"
        style={{ width: 240 }}
        data-bs-backdrop="true"
        data-bs-scroll="true"
        show={show ? "true" : undefined}
        onHide={() => setShow(false)}
      >
        <div className="offcanvas-header">
          <span className="fs-4 fw-bold" id="adminSidebarLabel">Admin Panel</span>
          <button
            type="button"
            className="btn-close btn-close-white text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Đóng menu"
            onClick={() => setShow(false)}
          ></button>
        </div>
        <hr className="bg-secondary" />
        <ul className="nav nav-pills flex-column mb-auto">
          {menuItems.map(item => (
            <li className="nav-item" key={item.to}>
              <Link
                to={item.to}
                className={`nav-link text-white text-start ${location.pathname === item.to ? 'active bg-primary' : ''}`}
                style={{ textAlign: 'left' }}
                data-bs-dismiss="offcanvas"
                onClick={() => setShow && setShow(false)}
              >
                <i className={`bi ${item.icon} me-2`}></i> {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <hr className="bg-secondary" />
        <div className="dropdown">
          <span className="d-block text-white">{user?.full_name}</span>
          <span className="text-secondary" style={{ fontSize: '0.9em' }}>{user?.role}</span>
        </div>
      </div>

      {/* Sidebar for desktop */}
      <div
        className="d-none d-md-flex flex-column bg-dark text-white p-3"
        style={{ width: 280, minHeight: '100vh' }} // tăng width
      >
        <div className="d-flex align-items-center mb-3 text-white text-decoration-none">
          <span className="fs-4 fw-bold">Admin Panel</span>
        </div>
        <hr className="bg-secondary" />
        <ul className="nav nav-pills flex-column mb-auto">
          {menuItems.map(item => (
            <li className="nav-item" key={item.to}>
              <Link
                to={item.to}
                className={`nav-link text-white ${location.pathname === item.to ? 'active bg-primary' : ''}`}
                style={{
                  textAlign: 'left',
                  whiteSpace: 'normal',
                  width: '100%',
                  paddingLeft: 12,
                  paddingRight: 12,
                  paddingTop: 8,
                  paddingBottom: 8,
                  fontSize: 16
                }}
              >
                <i className={`bi ${item.icon} me-2`}></i> {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <hr className="bg-secondary" />
        <div className="dropdown mt-auto">
          <span className="d-block text-white">{user?.full_name}</span>
          <span className="text-secondary" style={{ fontSize: '0.9em' }}>{user?.role}</span>
        </div>
      </div>
    </>
  );
};

export default AdminSidebar;
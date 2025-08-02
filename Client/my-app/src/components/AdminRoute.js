import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const AdminRoute = () => {
  const { user, isAuthenticated } = useContext(AuthContext);

  // Kiểm tra xem người dùng đã đăng nhập và có phải là Admin hoặc Manager không
  const isAdminOrManager = isAuthenticated && user && (user.role === 'Admin' || user.role === 'Manager');

  // Nếu đúng, cho phép truy cập. Nếu không, chuyển hướng về trang chủ
  return isAdminOrManager ? <Outlet /> : <Navigate to="/" />;
};

export default AdminRoute;
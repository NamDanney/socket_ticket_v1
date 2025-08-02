import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CreateTicketPage from './pages/CreateTicketPage';
import TicketDetailPage from './pages/TicketDetailPage';
import ProfilePage from './pages/ProfilePage';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagementPage from './pages/admin/UserManagementPage';
import TicketManagementPage from './pages/admin/TicketManagementPage';
import DepartmentManagementPage from './pages/admin/DepartmentManagementPage';
import TechnicianManagementPage from './pages/admin/TechnicianManagementPage';
import CategoryManagementPage from './pages/admin/CategoryManagementPage';
import WebsocketSessionPage from './pages/admin/WebsocketSessionPage';
import SlaManagementPage from './pages/admin/SlaManagementPage'; 
import CustomerManagementPage from './pages/admin/CustomerManagementPage';
import './styles/App.css';
import Footer from './components/Footer';

// Component nội bộ để quản lý layout
const AppLayout = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const isAdminPage = location.pathname.startsWith('/admin');
  // --- THÊM ĐIỀU KIỆN MỚI ---
  // Kiểm tra xem có phải là trang đăng nhập hoặc đăng ký không
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="app-container">
      {/* Chỉ hiển thị Navbar khi không phải trang Admin và không phải trang Auth */}
      {!isAdminPage && !isAuthPage && <Navbar />}
      
      <div className="main-content">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/create-ticket" element={<CreateTicketPage />} />
            <Route path="/ticket/:id" element={<TicketDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminRoute />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagementPage />} />
              <Route path="tickets" element={<TicketManagementPage />} />
              <Route path="departments" element={<DepartmentManagementPage />} />
              <Route path="technicians" element={<TechnicianManagementPage />} />
              <Route path="categories" element={<CategoryManagementPage />} />
              <Route path="customers" element={<CustomerManagementPage />} />
              <Route path="sla" element={<SlaManagementPage />} />
              <Route path="websocket-sessions" element={<WebsocketSessionPage />} />
            </Route>
          </Route>
        </Routes>
      </div>

      {isAuthenticated && !isAdminPage && !isAuthPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        {/* Component AppLayout sẽ xử lý logic hiển thị */}
        <AppLayout />
      </AuthProvider>
    </Router>
  );
}

export default App;

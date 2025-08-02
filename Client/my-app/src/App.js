import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CreateTicketPage from './pages/CreateTicketPage';
import TicketDetailPage from './pages/TicketDetailPage'; // Import trang mới
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import UserManagementPage from './pages/admin/UserManagementPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import TicketManagementPage from './pages/admin/TicketManagementPage';
import DepartmentManagementPage from './pages/admin/DepartmentManagementPage';
import TechnicianManagementPage from './pages/admin/TechnicianManagementPage';
import CategoryManagementPage from './pages/admin/CategoryManagementPage';
import WebsocketSessionPage from './pages/admin/WebsocketSessionPage';
import CustomerManagementPage from './pages/admin/CustomerManagementPage';
import './styles/App.css';

function App() {
  const { user } = useContext(AuthContext);

  return (
    <Router>
      <Navbar />
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route element={<PrivateRoute />}>
            {/* Nếu là Admin/Manager thì vào dashboard quản lý */}
            <Route
              path="/"
              element={
                user && (user.role === 'Admin' || user.role === 'Manager') ? (
                  <AdminDashboard />
                ) : (
                  <DashboardPage />
                )
              }
            />
            <Route path="/create-ticket" element={<CreateTicketPage />} />
            <Route path="/ticket/:id" element={<TicketDetailPage />} />
            <Route path="/admin/user" element={<UserManagementPage />} />
            <Route path="/admin/ticket" element={<TicketManagementPage />} />
            <Route path="/admin/department" element={<DepartmentManagementPage />} />
            <Route path="/admin/technician" element={<TechnicianManagementPage />} />
            <Route path="/admin/category" element={<CategoryManagementPage />} />
            <Route path="/admin/websocket-sessions" element={<WebsocketSessionPage />} />
            <Route path="/admin/customer" element={<CustomerManagementPage />} />
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;

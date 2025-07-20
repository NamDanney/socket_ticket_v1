import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CreateTicketPage from './pages/CreateTicketPage';
import TicketDetailPage from './pages/TicketDetailPage'; // Import trang mới
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import './styles/App.css';

function App() {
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
            <Route path="/" element={<DashboardPage />} />
            <Route path="/create-ticket" element={<CreateTicketPage />} />
            <Route path="/ticket/:id" element={<TicketDetailPage />} />
            {/* Các trang được bảo vệ khác sẽ được thêm vào đây */}
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;

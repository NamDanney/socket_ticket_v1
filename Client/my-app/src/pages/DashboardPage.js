import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext';
import ticketService from '../api/ticketService';
import '../styles/DashboardPage.css';

// Component thẻ thống kê có thể tái sử dụng
const StatCard = ({ title, value, icon, color }) => (
  <div className="card stat-card shadow-sm h-100">
    <div className="card-body">
      <div className="stat-card-content">
        <h6 className="text-uppercase mb-1">{title}</h6>
        <span className="stat-number">{value}</span>
      </div>
      <div className={`stat-card-icon bg-${color}`}>
        <i className={`bi ${icon}`}></i>
      </div>
    </div>
  </div>
);

// Đối tượng ánh xạ độ ưu tiên
const priorityMap = {
  low: 'Thấp',
  normal: 'Bình thường',
  high: 'Cao',
  critical: 'Khẩn cấp'
};

const priorityClassMap = {
  low: 'secondary',
  normal: 'primary',
  high: 'warning',
  critical: 'danger'
};

const DashboardPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all'); // State mới để lọc
  const { token, user } = useContext(AuthContext);
  const socket = useContext(SocketContext);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        if (token) {
          const response = await ticketService.getAllTickets(token);
          setTickets(response.data);
        }
      } catch (err) {
        setError('Không thể tải danh sách ticket.');
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, [token]);

  useEffect(() => {
    if (socket) {
      const handleTicketUpdate = (updatedTicket) => {
        setTickets(prev => prev.map(t => t.ticket_id === updatedTicket.ticket_id ? updatedTicket : t));
      };
      const handleNewTicket = (newTicket) => {
        setTickets(prev => [newTicket, ...prev]);
      };

      socket.on('ticket_list_updated', handleTicketUpdate);
      socket.on('new_ticket_created', handleNewTicket);

      return () => {
        socket.off('ticket_list_updated', handleTicketUpdate);
        socket.off('new_ticket_created', handleNewTicket);
      };
    }
  }, [socket]);

  // Cập nhật logic lọc
  const filteredTickets = tickets
    .filter(ticket => {
      if (priorityFilter === 'all') return true;
      return ticket.priority === priorityFilter;
    })
    .filter(ticket =>
      ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.ticket_number.toLowerCase().includes(searchTerm.toLowerCase())
    );

  // Tính toán các chỉ số thống kê
  const stats = {
    total: tickets.length,
    processing: tickets.filter(t => t.status_name === 'Đang xử lý').length,
    new: tickets.filter(t => t.status_name === 'Mới').length,
    completed: tickets.filter(t => t.status_name === 'Hoàn thành' || t.status_name === 'Đã giải quyết').length,
  };

  if (loading) {
    return <div className="d-flex justify-content-center align-items-center vh-100"><div className="spinner-border" role="status"><span className="visually-hidden">Loading...</span></div></div>;
  }

  if (error) {
    return <div className="container mt-5"><div className="alert alert-danger">{error}</div></div>;
  }

  return (
    <div className="dashboard-container">
      {/* Bỏ container-fluid vì dashboard-container đã xử lý padding */}
      {/* Header của trang */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h2 fw-bold mb-0">Bảng điều khiển</h1>
          <p className="text-muted">Chào mừng trở lại, {user?.full_name}!</p>
        </div>
        <Link to="/create-ticket" className="btn btn-primary">
          <i className="bi bi-plus-circle me-2"></i>Tạo Ticket Mới
        </Link>
      </div>

      {/* Các thẻ thống kê */}
      <div className="row g-4 mb-4">
        <div className="col-md-6 col-xl-3"><StatCard title="Tổng số Ticket" value={stats.total} icon="bi-ticket-detailed" color="primary" /></div>
        <div className="col-md-6 col-xl-3"><StatCard title="Đang xử lý" value={stats.processing} icon="bi-hourglass-split" color="warning" /></div>
        <div className="col-md-6 col-xl-3"><StatCard title="Ticket mới" value={stats.new} icon="bi-bell" color="info" /></div>
        <div className="col-md-6 col-xl-3"><StatCard title="Đã hoàn thành" value={stats.completed} icon="bi-check2-circle" color="success" /></div>
      </div>

      {/* Bảng danh sách ticket */}
      <div className="card tickets-table-card shadow-sm">
        <div className="card-header bg-white border-0 pt-3 pb-0">
          <div className="d-flex flex-wrap justify-content-between align-items-center">
            <h5 className="mb-2 mb-md-0">Danh sách Ticket của bạn</h5>
            <div className="input-group search-input">
              <span className="input-group-text bg-light border-0"><i className="bi bi-search"></i></span>
              <input
                type="text"
                className="form-control bg-light border-0"
                placeholder="Tìm theo tiêu đề, mã ticket..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          {/* Giao diện bộ lọc mới */}
          <div className="d-flex flex-wrap gap-2 mt-3 border-top pt-3 priority-filter-group">
            <button
              className={`btn btn-sm ${priorityFilter === 'all' ? 'btn-dark active' : 'btn-outline-secondary'}`}
              onClick={() => setPriorityFilter('all')}
            >
              Tất cả
            </button>
            {Object.entries(priorityMap).map(([key, value]) => (
              <button
                key={key}
                className={`btn btn-sm ${priorityFilter === key ? `btn-${priorityClassMap[key]} active` : `btn-outline-${priorityClassMap[key]}`}`}
                onClick={() => setPriorityFilter(key)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Mã Ticket</th>
                  <th>Tiêu đề</th>
                  <th>Trạng thái</th>
                  <th>Độ ưu tiên</th>
                  <th>Ngày tạo</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.length > 0 ? filteredTickets.map((ticket) => (
                  <tr key={ticket.ticket_id}>
                    <td><Link to={`/ticket/${ticket.ticket_id}`} className="ticket-link">{ticket.ticket_number}</Link></td>
                    <td>{ticket.subject}</td>
                    <td>
                      <span 
                        className="status-badge" 
                        style={{ '--status-color': ticket.color_code, '--status-bg-color': `${ticket.color_code}20` }}
                      >
                        {ticket.status_name}
                      </span>
                    </td>
                    <td><span className={`priority-badge bg-${priorityClassMap[ticket.priority] || 'secondary'}`}>{priorityMap[ticket.priority] || ticket.priority}</span></td>
                    <td>{new Date(ticket.created_at).toLocaleString()}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" className="text-center py-5 text-muted">
                      <i className="bi bi-inbox fs-2 mb-2 d-block"></i>
                      Không tìm thấy ticket nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
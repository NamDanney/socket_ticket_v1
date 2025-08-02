import React, { useEffect, useState, useContext, useCallback } from 'react';
import AuthContext from '../../context/AuthContext';
import AdminLayout from '../../components/admin/AdminLayout';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import '../../styles/AdminDashboard.css';

// --- Components con ---

const StatCardV4 = ({ title, value, icon, color }) => ( // Bỏ props trend và trendUp
  <div className="dashboard-card stat-card-v4">
    <div className="card-body">
      <div className={`stat-icon-v4 ${color}`}>
        <i className={`bi ${icon}`}></i>
      </div>
      <div className="stat-content">
        <h3 className="stat-value">{value}</h3>
        <p className="stat-title">{title}</p>
      </div>
    </div>
  </div>
);

const ActivityTable = ({ token }) => {
  const [data, setData] = useState({ activities: [], currentPage: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const fetchActivities = useCallback(async (page) => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5001/api/activity?page=${page}&limit=7`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(res.data);
    } catch (error) {
      console.error("Lỗi khi tải hoạt động:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchActivities(1);
  }, [fetchActivities]);

  const getActivityDetails = (activity) => {
    switch (activity.type) {
      case 'TICKET_CREATED':
        return {
          action: 'Tạo Ticket',
          details: <><strong>{activity.actor_name}</strong> đã tạo ticket <Link to={`/ticket/${activity.target_id}`}>"{activity.primary_content}"</Link></>,
          icon: 'bi-ticket-perforated-fill text-primary'
        };
      case 'USER_REGISTERED':
        return {
          action: 'Đăng ký mới',
          details: <><strong>{activity.actor_name}</strong> ({activity.primary_content}) vừa đăng ký tài khoản.</>,
          icon: 'bi-person-plus-fill text-success'
        };
      case 'COMMENT_ADDED':
        return {
          action: 'Thêm bình luận',
          details: <><strong>{activity.actor_name}</strong> đã bình luận trong ticket <Link to={`/ticket/${activity.target_id}`}>"{activity.primary_content}"</Link></>,
          icon: 'bi-chat-dots-fill text-info'
        };
      default:
        return {
          action: 'Hoạt động khác',
          details: 'Một hoạt động không xác định đã xảy ra.',
          icon: 'bi-bell-fill text-secondary'
        };
    }
  };

  return (
    <div className="dashboard-card" id="activity-card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="card-title mb-0"><i className="bi bi-lightning-charge-fill me-2"></i>Hoạt động gần đây</h5>
        <div className="pagination-controls">
          <button className="btn btn-sm btn-outline-secondary" onClick={() => fetchActivities(data.currentPage - 1)} disabled={data.currentPage <= 1 || loading}>
            <i className="bi bi-chevron-left"></i>
          </button>
          <span className="page-info">Trang {data.currentPage}/{data.totalPages}</span>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => fetchActivities(data.currentPage + 1)} disabled={data.currentPage >= data.totalPages || loading}>
            <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover activity-table mb-0">
            <thead>
              <tr>
                <th style={{width: '150px'}}>Hành động</th>
                <th>Chi tiết</th>
                <th className="text-end" style={{width: '170px'}}>Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="3" className="text-center p-4"><div className="spinner-border spinner-border-sm"></div></td></tr>
              ) : data.activities.map((activity, index) => {
                const { action, details, icon } = getActivityDetails(activity);
                return (
                  <tr key={index}>
                    <td><i className={`bi ${icon} me-2`}></i>{action}</td>
                    <td>{details}</td>
                    <td className="text-muted text-end">{new Date(activity.timestamp).toLocaleString('vi-VN')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const UnassignedTicketsList = ({ tickets }) => (
  <div className="dashboard-card" id="unassigned-tickets-card">
    <div className="card-header">
      <h5 className="card-title mb-0"><i className="bi bi-person-exclamation me-2"></i>Tickets chưa phân công</h5>
    </div>
    <div className="card-body p-0">
      {tickets.length > 0 ? (
        <ul className="list-group list-group-flush">
          {tickets.map(ticket => (
            <li key={ticket.ticket_id} className="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <Link to={`/ticket/${ticket.ticket_id}`} className="fw-bold text-dark d-block">{ticket.subject}</Link>
                <small className="text-muted">Khách hàng: {ticket.customer_name}</small>
              </div>
              <Link to={`/admin/tickets`} className="btn btn-sm btn-warning">Phân công</Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="p-4 text-center text-muted">
          <i className="bi bi-check2-circle fs-2 d-block mb-2"></i>
          Tuyệt vời! Không có ticket nào chờ phân công.
        </div>
      )}
    </div>
  </div>
);

const CategoryDistributionChart = ({ data }) => (
  <div className="dashboard-card" id="category-chart-card">
    <div className="card-header">
      <h5 className="card-title mb-0"><i className="bi bi-bar-chart-line-fill me-2"></i>Phân loại Ticket theo Danh mục</h5>
    </div>
    <div className="card-body">
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" name="Số lượng" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);

// --- Component Dashboard chính ---
const AdminDashboard = () => {
  const { token, user } = useContext(AuthContext);
  const [kpi, setKpi] = useState(null);
  const [unassignedTickets, setUnassignedTickets] = useState([]);
  const [categoryDistribution, setCategoryDistribution] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const [kpiRes, unassignedRes, categoryRes] = await Promise.all([
          axios.get(`http://localhost:5001/api/reports/kpi-summary`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('http://localhost:5001/api/tickets/unassigned', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('http://localhost:5001/api/reports/ticket-count-by-category', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        setKpi(kpiRes.data);
        setUnassignedTickets(unassignedRes.data);
        setCategoryDistribution(categoryRes.data);
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu dashboard:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading || !kpi) {
    return <AdminLayout user={user}><div className="d-flex justify-content-center align-items-center vh-100"><div className="spinner-border text-primary" role="status"></div></div></AdminLayout>;
  }

  return (
    <AdminLayout user={user}>
      <div className="dashboard-header-v3 mb-4">
        <h2 className="fw-bold text-dark">Dashboard Tổng Quan</h2>
      </div>

      <div className="admin-dashboard-grid">
        <StatCardV4 title="Tổng Tickets" value={kpi.totalTickets.value} icon="bi-ticket-detailed" color="color-primary" />
        <StatCardV4 title="Tỷ lệ hoàn thành" value={`${kpi.completionRate.value.toFixed(1)}%`} icon="bi-check-circle" color="color-success" />
        <StatCardV4 title="Kỹ thuật viên" value={kpi.totalTechnicians.value} icon="bi-person-gear" color="color-warning" />
        <StatCardV4 title="Khách hàng" value={kpi.totalCustomers.value} icon="bi-people" color="color-info" />

        <CategoryDistributionChart data={categoryDistribution} />
        <UnassignedTicketsList tickets={unassignedTickets} />
        <ActivityTable token={token} />
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
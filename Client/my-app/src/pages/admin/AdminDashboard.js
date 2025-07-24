
import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import StatCard from '../../components/admin/StatCard';
import ChartCard from '../../components/admin/ChartCard';
import DataTable from '../../components/admin/DataTable';
import TrendChart from '../../components/admin/TrendChart';

const API_REPORT = 'http://localhost:5001/api/reports/ticket-status';
const API_USERS = 'http://localhost:5001/api/users';
const API_TECHNICIANS = 'http://localhost:5001/api/technicians';
const API_CUSTOMERS = 'http://localhost:5001/api/customers';
const API_CATEGORY_STATS = 'http://localhost:5001/api/categories/stats/ticket-count';

const AdminDashboard = () => {
  const { token, user } = useContext(AuthContext);
  const [report, setReport] = useState([]);
  const [users, setUsers] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  const totalTickets = report.reduce((sum, r) => sum + Number(r.count), 0);
  const totalUsers = users.length;
  const totalTechnicians = technicians.length;
  const totalCustomers = customers.length;
  
  const completedTickets = report.find(r => r.status_name === 'Hoàn thành')?.count || 0;
  // const pendingTickets = report.find(r => r.status_name === 'Đang xử lý')?.count || 0;
  const completionRate = totalTickets > 0 ? ((completedTickets / totalTickets) * 100).toFixed(1) : 0;

  const roleStats = users.reduce((acc, u) => {
    const role = u.role_name || 'Chưa có';
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, {});

  useEffect(() => {
    if (token) {
      setLoading(true);
      Promise.all([
        axios.get(API_REPORT, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(API_USERS, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(API_TECHNICIANS, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(API_CUSTOMERS, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(API_CATEGORY_STATS, { headers: { Authorization: `Bearer ${token}` } }),
      ]).then(([reportRes, usersRes, techRes, custRes, catStatRes]) => {
        setReport(reportRes.data);
        setUsers(usersRes.data);
        setTechnicians(techRes.data);
        setCustomers(custRes.data);
        setCategoryStats(catStatRes.data);
        setLoading(false);
      }).catch(error => {
        console.error('Error loading dashboard data:', error);
        setLoading(false);
      });
    }
  }, [token, timeRange]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Đang tải...</span>
          </div>
          <p className="text-muted">Đang tải dữ liệu dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column flex-md-row" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <AdminHeader user={user} />
        
        <main className="container-fluid py-4">
          {/* Header Section */}
          <div className="row mb-4">
            <div className="col-12">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h2 className="fw-bold text-dark mb-1">Dashboard Tổng Quan</h2>
                  <p className="text-muted mb-0">Theo dõi hiệu suất hệ thống và thống kê chi tiết</p>
                </div>
                <div className="d-flex gap-2">
                  <select 
                    className="form-select" 
                    value={timeRange} 
                    onChange={(e) => setTimeRange(e.target.value)}
                    style={{ width: 'auto' }}
                  >
                    <option value="7d">7 ngày qua</option>
                    <option value="30d">30 ngày qua</option>
                    <option value="90d">3 tháng qua</option>
                    <option value="1y">1 năm qua</option>
                  </select>
                  <button className="btn btn-outline-primary">
                    <i className="bi bi-arrow-clockwise me-1"></i>
                    Làm mới
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="row mb-4">
            <div className="col-12 col-sm-6 col-lg-3 mb-3">
              <StatCard 
                title="Tổng Tickets" 
                value={totalTickets}
                icon="bi-ticket-perforated"
                color="primary"
                trend="+12%"
                trendUp={true}
              />
            </div>
            <div className="col-12 col-sm-6 col-lg-3 mb-3">
              <StatCard 
                title="Tỷ lệ hoàn thành" 
                value={`${completionRate}%`}
                icon="bi-check-circle"
                color="success"
                trend="+5%"
                trendUp={true}
              />
            </div>
            <div className="col-12 col-sm-6 col-lg-3 mb-3">
              <StatCard 
                title="Kỹ thuật viên" 
                value={totalTechnicians}
                icon="bi-person-gear"
                color="warning"
                trend="+2"
                trendUp={true}
              />
            </div>
            <div className="col-12 col-sm-6 col-lg-3 mb-3">
              <StatCard 
                title="Khách hàng" 
                value={totalCustomers}
                icon="bi-people"
                color="info"
                trend="+8%"
                trendUp={true}
              />
            </div>
          </div>

          {/* Charts Row */}
          <div className="row mb-4">
            <div className="col-12 col-lg-8 mb-4">
              <TrendChart 
                title="Xu hướng Tickets theo thời gian"
                data={report}
                timeRange={timeRange}
              />
            </div>
            <div className="col-12 col-lg-4 mb-4">
              <ChartCard 
                title="Phân bố theo trạng thái"
                type="doughnut"
                data={report}
                labelKey="status_name"
                valueKey="count"
              />
            </div>
          </div>

          {/* Detailed Stats Row */}
          <div className="row mb-4">
            <div className="col-12 col-lg-6 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-white border-bottom-0 py-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <h6 className="fw-semibold text-dark mb-0">
                      <i className="bi bi-bar-chart me-2 text-primary"></i>
                      Tickets theo danh mục
                    </h6>
                    <span className="badge bg-light text-dark">{categoryStats.length} danh mục</span>
                  </div>
                </div>
                <div className="card-body">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead className="table-light">
                        <tr>
                          <th className="border-0 fw-semibold">Danh mục</th>
                          <th className="border-0 fw-semibold text-end">Số lượng</th>
                          <th className="border-0 fw-semibold text-end">Tỷ lệ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {categoryStats.map(cat => {
                          const percentage = totalTickets > 0 ? ((cat.ticket_count / totalTickets) * 100).toFixed(1) : 0;
                          return (
                            <tr key={cat.category_id}>
                              <td>
                                <div className="d-flex align-items-center">
                                  <div className="bg-primary rounded-circle me-2" style={{ width: 8, height: 8 }}></div>
                                  {cat.category_name}
                                </div>
                              </td>
                              <td className="text-end">
                                <span className="badge bg-primary-subtle text-primary">{cat.ticket_count}</span>
                              </td>
                              <td className="text-end">
                                <small className="text-muted">{percentage}%</small>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-6 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-white border-bottom-0 py-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <h6 className="fw-semibold text-dark mb-0">
                      <i className="bi bi-people me-2 text-success"></i>
                      Phân bố người dùng
                    </h6>
                    <span className="badge bg-light text-dark">{totalUsers} người dùng</span>
                  </div>
                </div>
                <div className="card-body">
                  <div className="row g-3">
                    {Object.entries(roleStats).map(([role, count]) => {
                      const percentage = totalUsers > 0 ? ((count / totalUsers) * 100).toFixed(1) : 0;
                      return (
                        <div key={role} className="col-12">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span className="fw-medium">{role}</span>
                            <span className="text-muted small">{count} ({percentage}%)</span>
                          </div>
                          <div className="progress" style={{ height: 6 }}>
                            <div 
                              className="progress-bar bg-success" 
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="row">
            <div className="col-12">
              <DataTable 
                title="Hoạt động gần đây"
                data={users.slice(0, 10)}
                columns={[
                  { key: 'user_id', label: 'ID', width: '80px' },
                  { key: 'username', label: 'Tên đăng nhập' },
                  { key: 'full_name', label: 'Họ tên' },
                  { key: 'role_name', label: 'Vai trò', render: (value) => 
                    <span className="badge bg-primary-subtle text-primary">{value || 'Chưa có'}</span>
                  },
                  { key: 'is_active', label: 'Trạng thái', render: (value) => 
                    value ? 
                      <span className="badge bg-success-subtle text-success">
                        <i className="bi bi-check-circle me-1"></i>Hoạt động
                      </span> : 
                      <span className="badge bg-secondary-subtle text-secondary">
                        <i className="bi bi-pause-circle me-1"></i>Tạm dừng
                      </span>
                  }
                ]}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-muted mt-5 py-3">
            <small>&copy; {new Date().getFullYear()} Hệ thống quản lý hỗ trợ kỹ thuật. Phát triển bởi Team IT.</small>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import StatCard from '../../components/admin/StatCard';
import ChartCard from '../../components/admin/ChartCard';
import '../../styles/AdminPages.css';

const API_REPORTS = 'http://localhost:5001/api/reports';
const API_USERS = 'http://localhost:5001/api/users';
const API_TECHNICIANS = 'http://localhost:5001/api/technicians';
const API_CUSTOMERS = 'http://localhost:5001/api/customers';

const AdminDashboard = () => {
  const { token } = useContext(AuthContext);
  const [stats, setStats] = useState({
    report: [],
    users: [],
    technicians: [],
    customers: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (token) {
        setLoading(true);
        try {
          const headers = { Authorization: `Bearer ${token}` };
          const [reportRes, usersRes, techniciansRes, customersRes] = await Promise.all([
            axios.get(`${API_REPORTS}/status`, { headers }),
            axios.get(API_USERS, { headers }),
            axios.get(API_TECHNICIANS, { headers }),
            axios.get(API_CUSTOMERS, { headers })
          ]);

          setStats({
            report: reportRes.data,
            users: usersRes.data,
            technicians: techniciansRes.data,
            customers: customersRes.data
          });
        } catch (error) {
          console.error('Lỗi khi tải dữ liệu dashboard:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchDashboardData();
  }, [token]);

  const { report, users, technicians, customers } = stats;
  const totalTickets = report.reduce((sum, r) => sum + Number(r.count), 0);

  if (loading) {
    return (
      <div className="d-flex" style={{ minHeight: '100vh' }}>
        <AdminSidebar />
        <div className="flex-grow-1 d-flex justify-content-center align-items-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Đang tải...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
      <AdminSidebar />
      <div className="flex-grow-1">
        <main className="container-fluid py-4">
          <h2 className="mb-4">Dashboard</h2>
          <div className="row">
            <div className="col-xl-3 col-md-6 mb-4"><StatCard title="Tổng Tickets" value={totalTickets} icon="bi-ticket" color="primary" /></div>
            <div className="col-xl-3 col-md-6 mb-4"><StatCard title="Tổng Users" value={users.length} icon="bi-people" color="warning" /></div>
            <div className="col-xl-3 col-md-6 mb-4"><StatCard title="Kỹ thuật viên" value={technicians.length} icon="bi-person-gear" color="success" /></div>
            <div className="col-xl-3 col-md-6 mb-4"><StatCard title="Khách hàng" value={customers.length} icon="bi-person-badge" color="danger" /></div>
          </div>
          <div className="row">
            <div className="col-lg-8 mb-4">
              <ChartCard title="Tickets theo trạng thái" type="bar" data={report} labelKey="status_name" valueKey="count" />
            </div>
            <div className="col-lg-4 mb-4">
              <ChartCard title="Phân bố Tickets" type="doughnut" data={report} labelKey="status_name" valueKey="count" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;



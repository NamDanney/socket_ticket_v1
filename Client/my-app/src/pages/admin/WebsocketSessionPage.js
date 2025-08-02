import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminLayout from '../../components/admin/AdminLayout'; // Sửa import

const API_URL = 'http://localhost:5001/api/websocket-sessions';

const WebsocketSessionPage = () => {
  const { token, user } = useContext(AuthContext);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    if (token) {
      axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setSessions(res.data));
    }
  }, [token]);

  return (
    <AdminLayout user={user}>
      <div className="card shadow mb-4">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">Các phiên WebSocket đang hoạt động</h4>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Session ID</th>
                  <th>Tên người dùng</th>
                  <th>Email</th>
                  <th>Thời gian kết nối</th>
                  <th>Hoạt động cuối</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map(s => (
                  <tr key={s.session_id}>
                    <td>{s.session_id}</td>
                    <td>{s.full_name}</td>
                    <td>{s.email}</td>
                    <td>{new Date(s.connected_at).toLocaleString()}</td>
                    <td>{new Date(s.last_activity).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sessions.length === 0 && <div>Không có phiên hoạt động.</div>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default WebsocketSessionPage;
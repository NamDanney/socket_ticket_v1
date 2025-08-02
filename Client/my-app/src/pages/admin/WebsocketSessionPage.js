import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';

const API_SESSIONS = 'http://localhost:5001/api/websocket-sessions';

const WebsocketSessionPage = () => {
  const { token, user } = useContext(AuthContext);
  const [sessions, setSessions] = useState([]);
  const [message, setMessage] = useState('');

  const fetchSessions = () => {
    if (token) {
      axios.get(API_SESSIONS, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setSessions(res.data));
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 10000); // cập nhật mỗi 10s
    return () => clearInterval(interval);
  }, [token]);

  // const handleForceLogout = async (user_id) => {
  //   if (!window.confirm('Bạn chắc chắn muốn đăng xuất user này?')) return;
  //   try {
  //     await axios.post(`${API_SESSIONS}/force-logout/${user_id}`, {}, {
  //       headers: { Authorization: `Bearer ${token}` }
  //     });
  //     setMessage('Đã đăng xuất user từ xa');
  //     fetchSessions();
  //   } catch (err) {
  //     setMessage('Lỗi khi đăng xuất từ xa');
  //   }
  // };

  return (
    <div className="d-flex flex-column flex-md-row" style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <AdminHeader user={user} />
        <main className="container-fluid py-4">
          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white">
              <h4 className="mb-0">Quản lý phiên WebSocket</h4>
            </div>
            <div className="card-body">
              {message && <div className="alert alert-info">{message}</div>}
              <div className="table-responsive">
                <table className="table table-bordered align-middle">
                  <thead>
                    <tr>
                      <th>Session ID</th>
                      <th>User</th>
                      <th>Email</th>
                      <th>Socket ID</th>
                      <th>Thời gian kết nối</th>
                      <th>Hoạt động gần nhất</th>
                      {/* <th>Hành động</th> */}
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map(s => (
                      <tr key={s.session_id}>
                        <td>{s.session_id}</td>
                        <td>{s.full_name}</td>
                        <td>{s.email}</td>
                        <td>{s.socket_id}</td>
                        <td>{new Date(s.connected_at).toLocaleString()}</td>
                        <td>{new Date(s.last_activity).toLocaleString()}</td>
                        {/* <td>
                          <button className="btn btn-sm btn-danger" onClick={() => handleForceLogout(s.user_id)}>
                            Đăng xuất từ xa
                          </button>
                        </td> */}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {sessions.length === 0 && <div>Không có phiên hoạt động.</div>}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default WebsocketSessionPage;
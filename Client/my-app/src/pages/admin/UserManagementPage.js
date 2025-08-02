import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';

const API_URL = 'http://localhost:5001/api/users';

const UserManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [message, setMessage] = useState('');
  const [editUser, setEditUser] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', full_name: '' });
  const [search, setSearch] = useState(''); // Thêm state tìm kiếm

  useEffect(() => {
    if (token) {
      axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setUsers(res.data));
      axios.get(`${API_URL}/roles`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setRoles(res.data));
    }
  }, [token, message]);

  const handleRoleChange = async (userId, roleId) => {
    try {
      await axios.post(`${API_URL}/assign-role`, {
        user_id: userId,
        role_id: roleId
      }, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Cập nhật vai trò thành công!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Lỗi khi cập nhật vai trò');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa user này?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Xóa user thành công!');
    } catch (err) {
      setMessage('Lỗi khi xóa user');
    }
  };

  const handleEdit = (user) => {
    setEditUser({ ...user });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/${editUser.user_id}`, {
        full_name: editUser.full_name,
        email: editUser.email
      }, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Cập nhật user thành công!');
      setEditUser(null);
    } catch (err) {
      setMessage('Lỗi khi cập nhật user');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_URL, newUser, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Tạo user thành công!');
      setShowAdd(false);
      setNewUser({ username: '', email: '', password: '', full_name: '' });
    } catch (err) {
      setMessage(err.response?.data?.message || JSON.stringify(err.response?.data) || 'Lỗi khi tạo user');
    }
  };

  const handleToggleActive = async (userId, newStatus) => {
    try {
      await axios.patch(`${API_URL}/${userId}/active`, { is_active: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Cập nhật trạng thái hoạt động thành công!');
    } catch (err) {
      setMessage('Lỗi khi cập nhật trạng thái hoạt động');
    }
  };

  // Lọc users theo tìm kiếm (username, email, full_name)
  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.full_name && u.full_name.toLowerCase().includes(search.toLowerCase()))
  );

  const isAdmin = user && user.role === 'Admin';

  return (
    <div className="d-flex flex-column flex-md-row" style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <AdminHeader user={user} />
        <main className="container-fluid py-4">
          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white d-flex flex-column flex-md-row align-items-stretch align-items-md-center justify-content-between gap-2">
              <h4 className="mb-0 flex-grow-1">Quản lý người dùng</h4>
              {isAdmin && (
                <button
                  className="btn btn-success ms-md-auto w-30 w-md-auto"
                  style={{ minWidth: 180 }}
                  onClick={() => setShowAdd(true)}
                >
                  <i className="bi bi-plus-circle"></i> Thêm user mới
                </button>
              )}
            </div>
            <div className="card-body">
              {/* Ô tìm kiếm */}
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Tìm kiếm theo tên đăng nhập, họ tên hoặc email..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ maxWidth: 350, display: 'inline-block' }}
                />
              </div>
              {message && <div className="alert alert-info">{message}</div>}
              {/* Bảng user */}
              <div className="table-responsive">
                <table className="table table-striped table-bordered mb-4 align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Tên đăng nhập</th>
                      <th>Email</th>
                      <th>Họ tên</th>
                      <th>Vai trò</th>
                      <th>Trạng thái</th>
                      {isAdmin && <th>Hành động</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(u => (
                      <tr key={u.user_id}>
                        <td>{u.user_id}</td>
                        <td>{u.username}</td>
                        <td>
                          {editUser && editUser.user_id === u.user_id ? (
                            <input className="form-control" value={editUser.email}
                              onChange={e => setEditUser({ ...editUser, email: e.target.value })} />
                          ) : u.email}
                        </td>
                        <td>
                          {editUser && editUser.user_id === u.user_id ? (
                            <input className="form-control" value={editUser.full_name}
                              onChange={e => setEditUser({ ...editUser, full_name: e.target.value })} />
                          ) : u.full_name}
                        </td>
                        <td>
                          {isAdmin ? (
                            <select
                              className="form-select"
                              value={roles.find(r => r.role_name === u.role_name)?.role_id || ''}
                              onChange={e => handleRoleChange(u.user_id, Number(e.target.value))}
                            >
                              <option value="">Chọn vai trò</option>
                              {roles.map(r => (
                                <option key={r.role_id} value={r.role_id}>{r.role_name}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="badge bg-primary">{u.role_name || 'Chưa có'}</span>
                          )}
                        </td>
                        <td>
                          {u.is_active ? (
                            <span className="badge bg-success">Hoạt động</span>
                          ) : (
                            <span className="badge bg-secondary">Ngừng</span>
                          )}
                        </td>
                        {isAdmin && (
                          <td>
                            {editUser && editUser.user_id === u.user_id ? (
                              <>
                                <button className="btn btn-sm btn-primary me-2 mb-1 mb-md-0" onClick={handleEditSubmit}>Lưu</button>
                                <button className="btn btn-sm btn-secondary" onClick={() => setEditUser(null)}>Hủy</button>
                              </>
                            ) : (
                              <>
                                <button className="btn btn-sm btn-warning me-2 mb-1 mb-md-0" onClick={() => handleEdit(u)}>Sửa</button>
                                <button className="btn btn-sm btn-danger me-2 mb-1 mb-md-0" onClick={() => handleDelete(u.user_id)}>Xóa</button>
                                <button
                                  className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-success'}`}
                                  onClick={() => handleToggleActive(u.user_id, !u.is_active)}
                                >
                                  {u.is_active ? 'Khóa' : 'Kích hoạt'}
                                </button>
                              </>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          {/* Modal thêm user */}
          {showAdd && (
            <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleAddUser}>
                    <div className="modal-header">
                      <h5 className="modal-title">Thêm user mới</h5>
                      <button type="button" className="btn-close" onClick={() => setShowAdd(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Tên đăng nhập</label>
                        <input className="form-control" required value={newUser.username}
                          onChange={e => setNewUser({ ...newUser, username: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Email</label>
                        <input className="form-control" type="email" required value={newUser.email}
                          onChange={e => setNewUser({ ...newUser, email: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Mật khẩu</label>
                        <input className="form-control" type="password" required value={newUser.password}
                          onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Họ tên</label>
                        <input className="form-control" required value={newUser.full_name}
                          onChange={e => setNewUser({ ...newUser, full_name: e.target.value })} />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Đóng</button>
                      <button type="submit" className="btn btn-success">Thêm mới</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserManagementPage;
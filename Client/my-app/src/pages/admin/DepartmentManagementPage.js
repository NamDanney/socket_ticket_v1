import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';

const API_URL = 'http://localhost:5001/api/departments';
const API_USERS = 'http://localhost:5001/api/users';

const DepartmentManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [newDept, setNewDept] = useState({ department_name: '', description: '', manager_id: '' });
  const [editDept, setEditDept] = useState(null);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');

  // Lấy danh sách phòng ban
  const fetchDepartments = () => {
    if (token) {
      axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setDepartments(res.data));
    }
  };

  // Lấy danh sách user để chọn trưởng phòng
  const fetchUsers = () => {
    if (token) {
      axios.get(API_USERS, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setUsers(res.data));
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchUsers();
  }, [token, message]);

  // Thêm phòng ban
  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_URL, newDept, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Tạo phòng ban thành công!');
      setShowAdd(false);
      setNewDept({ department_name: '', description: '', manager_id: '' });
    } catch (err) {
      setMessage('Lỗi khi tạo phòng ban');
    }
  };

  // Sửa phòng ban
  const handleEdit = (dept) => {
    setEditDept({
      ...dept,
      manager_id: dept.manager_id || ''
    });
    setShowEdit(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/${editDept.department_id}`, editDept, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Cập nhật phòng ban thành công!');
      setShowEdit(false);
      setEditDept(null);
    } catch (err) {
      setMessage('Lỗi khi cập nhật phòng ban');
    }
  };

  // Xóa phòng ban
  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa phòng ban này?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Xóa phòng ban thành công!');
    } catch (err) {
      setMessage('Lỗi khi xóa phòng ban');
    }
  };

  // Lọc phòng ban theo tên
  const filteredDepartments = departments.filter(d =>
    d.department_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="d-flex flex-column flex-md-row" style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <AdminHeader user={user} />
        <main className="container-fluid py-4">
          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Quản lý phòng ban</h4>
              <button className="btn btn-success" onClick={() => setShowAdd(true)}>
                <i className="bi bi-plus-circle"></i> Thêm phòng ban
              </button>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Tìm kiếm theo tên phòng ban..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ maxWidth: 350, display: 'inline-block' }}
                />
              </div>
              {message && <div className="alert alert-info">{message}</div>}
              <div className="table-responsive">
                <table className="table table-bordered align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Tên phòng ban</th>
                      <th>Mô tả</th>
                      <th>Trưởng phòng</th>
                      <th>Trạng thái</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDepartments.map(d => (
                      <tr key={d.department_id}>
                        <td>{d.department_id}</td>
                        <td>{d.department_name}</td>
                        <td>{d.description}</td>
                        <td>{d.manager_name || 'Chưa có'}</td>
                        <td>
                          {d.is_active ? (
                            <span className="badge bg-success">Hoạt động</span>
                          ) : (
                            <span className="badge bg-secondary">Ngừng</span>
                          )}
                        </td>
                        <td>
                          <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(d)}>
                            Sửa
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(d.department_id)}>
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          {/* Modal thêm phòng ban */}
          {showAdd && (
            <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleAdd}>
                    <div className="modal-header">
                      <h5 className="modal-title">Thêm phòng ban</h5>
                      <button type="button" className="btn-close" onClick={() => setShowAdd(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Tên phòng ban</label>
                        <input className="form-control" required value={newDept.department_name}
                          onChange={e => setNewDept({ ...newDept, department_name: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Mô tả</label>
                        <input className="form-control" value={newDept.description}
                          onChange={e => setNewDept({ ...newDept, description: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trưởng phòng</label>
                        <select
                          className="form-select"
                          value={newDept.manager_id}
                          onChange={e => setNewDept({ ...newDept, manager_id: e.target.value })}
                        >
                          <option value="">-- Chọn trưởng phòng --</option>
                          {users.map(u => (
                            <option key={u.user_id} value={u.user_id}>{u.full_name}</option>
                          ))}
                        </select>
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
          {/* Modal sửa phòng ban */}
          {showEdit && editDept && (
            <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleEditSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Sửa phòng ban</h5>
                      <button type="button" className="btn-close" onClick={() => setShowEdit(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Tên phòng ban</label>
                        <input className="form-control" required value={editDept.department_name}
                          onChange={e => setEditDept({ ...editDept, department_name: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Mô tả</label>
                        <input className="form-control" value={editDept.description}
                          onChange={e => setEditDept({ ...editDept, description: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trưởng phòng</label>
                        <select
                          className="form-select"
                          value={editDept.manager_id || ''}
                          onChange={e => setEditDept({ ...editDept, manager_id: e.target.value })}
                        >
                          <option value="">-- Chọn trưởng phòng --</option>
                          {users.map(u => (
                            <option key={u.user_id} value={u.user_id}>{u.full_name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trạng thái</label>
                        <select
                          className="form-select"
                          value={editDept.is_active ? 1 : 0}
                          onChange={e => setEditDept({ ...editDept, is_active: Number(e.target.value) })}
                        >
                          <option value={1}>Hoạt động</option>
                          <option value={0}>Ngừng</option>
                        </select>
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowEdit(false)}>Đóng</button>
                      <button type="submit" className="btn btn-success">Lưu thay đổi</button>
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

export default DepartmentManagementPage;
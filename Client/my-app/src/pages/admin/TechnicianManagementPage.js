import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';

const API_TECHNICIANS = 'http://localhost:5001/api/technicians';
const API_DEPARTMENTS = 'http://localhost:5001/api/departments';
const API_USERS = 'http://localhost:5001/api/users';

const defaultTech = {
  user_id: '',
  department_id: '',
  skill_level: 'junior',
  specialization: '',
  max_concurrent_tickets: 5,
  is_available: true,
  shift_start: '',
  shift_end: ''
};

const TechnicianManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [technicians, setTechnicians] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [newTech, setNewTech] = useState({ ...defaultTech });
  const [editTech, setEditTech] = useState(null);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');

  const fetchTechnicians = () => {
    if (token) {
      axios.get(API_TECHNICIANS, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setTechnicians(res.data));
    }
  };

  const fetchDepartments = () => {
    if (token) {
      axios.get(API_DEPARTMENTS, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setDepartments(res.data));
    }
  };

  const fetchUsers = () => {
    if (token) {
      axios.get(API_USERS, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setUsers(res.data.filter(u => u.role_name === 'Technician')));
    }
  };

  useEffect(() => {
    fetchTechnicians();
    fetchDepartments();
    fetchUsers();
  }, [token, message]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_TECHNICIANS, newTech, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Thêm kỹ thuật viên thành công!');
      setShowAdd(false);
      setNewTech({ ...defaultTech });
    } catch (err) {
      setMessage('Lỗi khi thêm kỹ thuật viên');
    }
  };

  const handleEdit = (tech) => {
    setEditTech({
      ...tech,
      is_available: tech.is_available ? true : false,
      shift_start: tech.shift_start ? tech.shift_start.slice(0, 5) : '',
      shift_end: tech.shift_end ? tech.shift_end.slice(0, 5) : ''
    });
    setShowEdit(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_TECHNICIANS}/${editTech.technician_id}`, editTech, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Cập nhật kỹ thuật viên thành công!');
      setShowEdit(false);
      setEditTech(null);
    } catch (err) {
      setMessage('Lỗi khi cập nhật kỹ thuật viên');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa kỹ thuật viên này?')) return;
    try {
      await axios.delete(`${API_TECHNICIANS}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Xóa kỹ thuật viên thành công!');
    } catch (err) {
      setMessage('Lỗi khi xóa kỹ thuật viên');
    }
  };

  const filteredTechnicians = technicians.filter(t =>
    t.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    t.email?.toLowerCase().includes(search.toLowerCase()) ||
    (t.department_name && t.department_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="d-flex flex-column flex-md-row" style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <AdminHeader user={user} />
        <main className="container-fluid py-4">
          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Quản lý kỹ thuật viên</h4>
              <button className="btn btn-success" onClick={() => setShowAdd(true)}>
                <i className="bi bi-plus-circle"></i> Thêm kỹ thuật viên
              </button>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Tìm kiếm theo tên, email hoặc phòng ban..."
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
                      <th>Họ tên</th>
                      <th>Email</th>
                      <th>Phòng ban</th>
                      <th>Trình độ</th>
                      <th>Chuyên môn</th>
                      <th>Số ticket tối đa</th>
                      <th>Ca làm</th>
                      <th>Trạng thái</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTechnicians.map(t => (
                      <tr key={t.technician_id}>
                        <td>{t.technician_id}</td>
                        <td>{t.full_name}</td>
                        <td>{t.email}</td>
                        <td>{t.department_name || 'Chưa có'}</td>
                        <td>{t.skill_level}</td>
                        <td>{t.specialization || '-'}</td>
                        <td>{t.max_concurrent_tickets}</td>
                        <td>
                          {t.shift_start && t.shift_end
                            ? `${t.shift_start.slice(0, 5)} - ${t.shift_end.slice(0, 5)}`
                            : '-'}
                        </td>
                        <td>
                          {t.is_available ? (
                            <span className="badge bg-success">Sẵn sàng</span>
                          ) : (
                            <span className="badge bg-secondary">Ngừng</span>
                          )}
                        </td>
                        <td>
                          <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(t)}>
                            Sửa
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(t.technician_id)}>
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
          {/* Modal thêm kỹ thuật viên */}
          {showAdd && (
            <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleAdd}>
                    <div className="modal-header">
                      <h5 className="modal-title">Thêm kỹ thuật viên</h5>
                      <button type="button" className="btn-close" onClick={() => setShowAdd(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Chọn user</label>
                        <select
                          className="form-select"
                          value={newTech.user_id}
                          onChange={e => setNewTech({ ...newTech, user_id: e.target.value })}
                          required
                        >
                          <option value="">-- Chọn user --</option>
                          {users.map(u => (
                            <option key={u.user_id} value={u.user_id}>{u.full_name} ({u.email})</option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Phòng ban</label>
                        <select
                          className="form-select"
                          value={newTech.department_id}
                          onChange={e => setNewTech({ ...newTech, department_id: e.target.value })}
                          required
                        >
                          <option value="">-- Chọn phòng ban --</option>
                          {departments.map(d => (
                            <option key={d.department_id} value={d.department_id}>{d.department_name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trình độ</label>
                        <select
                          className="form-select"
                          value={newTech.skill_level}
                          onChange={e => setNewTech({ ...newTech, skill_level: e.target.value })}
                        >
                          <option value="junior">Junior</option>
                          <option value="senior">Senior</option>
                          <option value="expert">Expert</option>
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Chuyên môn</label>
                        <input
                          className="form-control"
                          value={newTech.specialization}
                          onChange={e => setNewTech({ ...newTech, specialization: e.target.value })}
                        />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Số ticket tối đa</label>
                        <input
                          className="form-control"
                          type="number"
                          min={1}
                          value={newTech.max_concurrent_tickets}
                          onChange={e => setNewTech({ ...newTech, max_concurrent_tickets: e.target.value })}
                        />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Ca làm</label>
                        <div className="d-flex gap-2">
                          <input
                            className="form-control"
                            type="time"
                            value={newTech.shift_start}
                            onChange={e => setNewTech({ ...newTech, shift_start: e.target.value })}
                          />
                          <span className="align-self-center">-</span>
                          <input
                            className="form-control"
                            type="time"
                            value={newTech.shift_end}
                            onChange={e => setNewTech({ ...newTech, shift_end: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trạng thái</label>
                        <select
                          className="form-select"
                          value={newTech.is_available ? 1 : 0}
                          onChange={e => setNewTech({ ...newTech, is_available: e.target.value === "1" })}
                        >
                          <option value={1}>Sẵn sàng</option>
                          <option value={0}>Ngừng</option>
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
          {/* Modal sửa kỹ thuật viên */}
          {showEdit && editTech && (
            <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleEditSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Sửa kỹ thuật viên</h5>
                      <button type="button" className="btn-close" onClick={() => setShowEdit(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Phòng ban</label>
                        <select
                          className="form-select"
                          value={editTech.department_id}
                          onChange={e => setEditTech({ ...editTech, department_id: e.target.value })}
                          required
                        >
                          <option value="">-- Chọn phòng ban --</option>
                          {departments.map(d => (
                            <option key={d.department_id} value={d.department_id}>{d.department_name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trình độ</label>
                        <select
                          className="form-select"
                          value={editTech.skill_level}
                          onChange={e => setEditTech({ ...editTech, skill_level: e.target.value })}
                        >
                          <option value="junior">Junior</option>
                          <option value="senior">Senior</option>
                          <option value="expert">Expert</option>
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Chuyên môn</label>
                        <input
                          className="form-control"
                          value={editTech.specialization}
                          onChange={e => setEditTech({ ...editTech, specialization: e.target.value })}
                        />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Số ticket tối đa</label>
                        <input
                          className="form-control"
                          type="number"
                          min={1}
                          value={editTech.max_concurrent_tickets}
                          onChange={e => setEditTech({ ...editTech, max_concurrent_tickets: e.target.value })}
                        />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Ca làm</label>
                        <div className="d-flex gap-2">
                          <input
                            className="form-control"
                            type="time"
                            value={editTech.shift_start}
                            onChange={e => setEditTech({ ...editTech, shift_start: e.target.value })}
                          />
                          <span className="align-self-center">-</span>
                          <input
                            className="form-control"
                            type="time"
                            value={editTech.shift_end}
                            onChange={e => setEditTech({ ...editTech, shift_end: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trạng thái</label>
                        <select
                          className="form-select"
                          value={editTech.is_available ? 1 : 0}
                          onChange={e => setEditTech({ ...editTech, is_available: e.target.value === "1" })}
                        >
                          <option value={1}>Sẵn sàng</option>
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

export default TechnicianManagementPage;
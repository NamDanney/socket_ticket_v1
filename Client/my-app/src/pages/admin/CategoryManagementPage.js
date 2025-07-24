import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';

const API_CATEGORIES = 'http://localhost:5001/api/categories';

const CategoryManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [newCat, setNewCat] = useState({ category_name: '', description: '', parent_id: '', is_active: 1 });
  const [editCat, setEditCat] = useState(null);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');

  const fetchCategories = () => {
    if (token) {
      axios.get(API_CATEGORIES, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setCategories(res.data));
      axios.get(`${API_CATEGORIES}/stats/ticket-count`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setStats(res.data));
    }
  };

  useEffect(() => { fetchCategories(); }, [token, message]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_CATEGORIES, newCat, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Tạo danh mục thành công!');
      setShowAdd(false);
      setNewCat({ category_name: '', description: '', parent_id: '', is_active: 1 });
    } catch (err) {
      setMessage('Lỗi khi tạo danh mục');
    }
  };

  const handleEdit = (cat) => {
    setEditCat({ ...cat, parent_id: cat.parent_id || '' });
    setShowEdit(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_CATEGORIES}/${editCat.category_id}`, editCat, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Cập nhật danh mục thành công!');
      setShowEdit(false);
      setEditCat(null);
    } catch (err) {
      setMessage('Lỗi khi cập nhật danh mục');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa danh mục này?')) return;
    try {
      await axios.delete(`${API_CATEGORIES}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Xóa danh mục thành công!');
    } catch (err) {
      setMessage('Lỗi khi xóa danh mục');
    }
  };

  const filteredCategories = categories.filter(c =>
    c.category_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="d-flex flex-column flex-md-row" style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <AdminHeader user={user} />
        <main className="container-fluid py-4">
          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Quản lý danh mục vấn đề</h4>
              <button className="btn btn-success" onClick={() => setShowAdd(true)}>
                <i className="bi bi-plus-circle"></i> Thêm danh mục
              </button>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Tìm kiếm theo tên danh mục..."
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
                      <th>Tên danh mục</th>
                      <th>Mô tả</th>
                      <th>Danh mục cha</th>
                      <th>Trạng thái</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCategories.map(c => (
                      <tr key={c.category_id}>
                        <td>{c.category_id}</td>
                        <td>{c.category_name}</td>
                        <td>{c.description}</td>
                        <td>{c.parent_name || '-'}</td>
                        <td>
                          {c.is_active ? (
                            <span className="badge bg-success">Hoạt động</span>
                          ) : (
                            <span className="badge bg-secondary">Ngừng</span>
                          )}
                        </td>
                        <td>
                          <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(c)}>
                            Sửa
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.category_id)}>
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4">
                <h5>Thống kê số lượng ticket theo danh mục</h5>
                <table className="table table-bordered">
                  <thead>
                    <tr>
                      <th>Tên danh mục</th>
                      <th>Số lượng ticket</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map(s => (
                      <tr key={s.category_id}>
                        <td>{s.category_name}</td>
                        <td><span className="badge bg-info">{s.ticket_count}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          {/* Modal thêm danh mục */}
          {showAdd && (
            <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleAdd}>
                    <div className="modal-header">
                      <h5 className="modal-title">Thêm danh mục</h5>
                      <button type="button" className="btn-close" onClick={() => setShowAdd(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Tên danh mục</label>
                        <input className="form-control" required value={newCat.category_name}
                          onChange={e => setNewCat({ ...newCat, category_name: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Mô tả</label>
                        <input className="form-control" value={newCat.description}
                          onChange={e => setNewCat({ ...newCat, description: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Danh mục cha</label>
                        <select
                          className="form-select"
                          value={newCat.parent_id}
                          onChange={e => setNewCat({ ...newCat, parent_id: e.target.value })}
                        >
                          <option value="">-- Không có --</option>
                          {categories.map(c => (
                            <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trạng thái</label>
                        <select
                          className="form-select"
                          value={newCat.is_active}
                          onChange={e => setNewCat({ ...newCat, is_active: Number(e.target.value) })}
                        >
                          <option value={1}>Hoạt động</option>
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
          {/* Modal sửa danh mục */}
          {showEdit && editCat && (
            <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleEditSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Sửa danh mục</h5>
                      <button type="button" className="btn-close" onClick={() => setShowEdit(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Tên danh mục</label>
                        <input className="form-control" required value={editCat.category_name}
                          onChange={e => setEditCat({ ...editCat, category_name: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Mô tả</label>
                        <input className="form-control" value={editCat.description}
                          onChange={e => setEditCat({ ...editCat, description: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Danh mục cha</label>
                        <select
                          className="form-select"
                          value={editCat.parent_id || ''}
                          onChange={e => setEditCat({ ...editCat, parent_id: e.target.value })}
                        >
                          <option value="">-- Không có --</option>
                          {categories.filter(c => c.category_id !== editCat.category_id).map(c => (
                            <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trạng thái</label>
                        <select
                          className="form-select"
                          value={editCat.is_active}
                          onChange={e => setEditCat({ ...editCat, is_active: Number(e.target.value) })}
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

export default CategoryManagementPage;
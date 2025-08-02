import React, { useEffect, useState, useContext, useCallback } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminLayout from '../../components/admin/AdminLayout';

const API_URL = 'http://localhost:5001/api/sla';

const SlaManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [policies, setPolicies] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentPolicy, setCurrentPolicy] = useState(null);
  const [message, setMessage] = useState('');

  const fetchPolicies = useCallback(() => {
    if (token) {
      axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setPolicies(res.data))
        .catch(err => setMessage('Lỗi khi tải chính sách SLA.'));
    }
  }, [token]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const handleOpenModal = (policy = null) => {
    setIsEditMode(!!policy);
    setCurrentPolicy(policy || {
      policy_name: '',
      customer_type: 'basic',
      priority: 'low',
      response_time_hours: 8,
      resolution_time_hours: 24,
      is_active: true
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCurrentPolicy(null);
    setMessage('');
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCurrentPolicy(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isEditMode ? `${API_URL}/${currentPolicy.sla_id}` : API_URL;
    const method = isEditMode ? 'put' : 'post';

    try {
      const res = await axios[method](url, currentPolicy, { headers: { Authorization: `Bearer ${token}` } });
      setMessage(res.data.message);
      fetchPolicies();
      handleCloseModal();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Đã xảy ra lỗi.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa chính sách này?')) return;
    try {
      const res = await axios.delete(`${API_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage(res.data.message);
      fetchPolicies();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Lỗi khi xóa chính sách.');
    }
  };

  return (
    <AdminLayout user={user}>
      <div className="card shadow mb-4">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Quản lý Chính sách SLA</h4>
          <button className="btn btn-success" onClick={() => handleOpenModal()}>
            <i className="bi bi-plus-circle"></i> Thêm chính sách
          </button>
        </div>
        <div className="card-body">
          {message && <div className="alert alert-info">{message}</div>}
          <div className="table-responsive">
            <table className="table table-bordered align-middle">
              <thead>
                <tr>
                  <th>Tên chính sách</th>
                  <th>Loại khách hàng</th>
                  <th>Ưu tiên</th>
                  <th>Thời gian phản hồi (giờ)</th>
                  <th>Thời gian giải quyết (giờ)</th>
                  <th>Trạng thái</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {policies.map(p => (
                  <tr key={p.sla_id}>
                    <td>{p.policy_name}</td>
                    <td>{p.customer_type}</td>
                    <td>{p.priority}</td>
                    <td>{p.response_time_hours}</td>
                    <td>{p.resolution_time_hours}</td>
                    <td>
                      {p.is_active ? <span className="badge bg-success">Hoạt động</span> : <span className="badge bg-secondary">Ngừng</span>}
                    </td>
                    <td>
                      <button className="btn btn-sm btn-warning me-2" onClick={() => handleOpenModal(p)}>Sửa</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.sla_id)}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <form onSubmit={handleSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">{isEditMode ? 'Sửa' : 'Thêm'} chính sách SLA</h5>
                  <button type="button" className="btn-close" onClick={handleCloseModal}></button>
                </div>
                <div className="modal-body">
                  {/* Form fields */}
                  <div className="mb-3">
                    <label className="form-label">Tên chính sách</label>
                    <input type="text" name="policy_name" value={currentPolicy.policy_name} onChange={handleChange} className="form-control" required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Loại khách hàng</label>
                    <select name="customer_type" value={currentPolicy.customer_type} onChange={handleChange} className="form-select">
                      <option value="basic">Basic</option>
                      <option value="premium">Premium</option>
                      <option value="enterprise">Enterprise</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Mức độ ưu tiên</label>
                    <select name="priority" value={currentPolicy.priority} onChange={handleChange} className="form-select">
                      <option value="low">Thấp</option>
                      <option value="normal">Bình thường</option>
                      <option value="high">Cao</option>
                      <option value="critical">Khẩn cấp</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Thời gian phản hồi (giờ)</label>
                    <input type="number" name="response_time_hours" value={currentPolicy.response_time_hours} onChange={handleChange} className="form-control" required min="1" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Thời gian giải quyết (giờ)</label>
                    <input type="number" name="resolution_time_hours" value={currentPolicy.resolution_time_hours} onChange={handleChange} className="form-control" required min="1" />
                  </div>
                  <div className="form-check">
                    <input type="checkbox" name="is_active" checked={currentPolicy.is_active} onChange={handleChange} className="form-check-input" id="is_active_check" />
                    <label className="form-check-label" htmlFor="is_active_check">Kích hoạt</label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Đóng</button>
                  <button type="submit" className="btn btn-primary">Lưu</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default SlaManagementPage;
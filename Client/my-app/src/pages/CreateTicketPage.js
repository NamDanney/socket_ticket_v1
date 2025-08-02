import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import ticketService from '../api/ticketService';
import '../styles/CreateTicketPage.css';

const CreateTicketPage = () => {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState('normal');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        if (token) {
          const response = await ticketService.getAllCategories(token);
          setCategories(response.data);
          if (response.data.length > 0) {
            setCategoryId(response.data[0].category_id);
          }
        }
      } catch (err) {
        setError('Không thể tải danh sách danh mục.');
      }
    };
    fetchCategories();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!categoryId) {
      setError('Vui lòng chọn một danh mục.');
      return;
    }

    const ticketData = {
      subject,
      description,
      category_id: categoryId,
      priority,
    };

    try {
      await ticketService.createTicket(ticketData, token);
      setSuccess('Tạo ticket thành công! Bạn sẽ được chuyển về trang chủ.');
      setTimeout(() => {
        navigate('/');
      }, 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tạo ticket.');
    }
  };

  return (
    <div className="create-ticket-container">
      <div className="card create-ticket-card">
        <div className="card-header text-center">
          <h2>Gửi Yêu Cầu Hỗ Trợ</h2>
          <p className="mb-0 text-white-50">Chúng tôi sẽ phản hồi trong thời gian sớm nhất.</p>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            
            <div className="mb-4">
              <label htmlFor="subject" className="form-label">Tiêu đề</label>
              <input
                type="text"
                id="subject"
                className="form-control"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ví dụ: Lỗi không thể đăng nhập"
                required
              />
            </div>

            <div className="row mb-4">
              <div className="col-md-6">
                <label htmlFor="category" className="form-label">Danh mục vấn đề</label>
                <select id="category" className="form-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                  {categories.map(cat => (
                    <option key={cat.category_id} value={cat.category_id}>
                      {cat.category_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label htmlFor="priority" className="form-label">Mức độ ưu tiên</label>
                <select id="priority" className="form-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option value="low">Thấp</option>
                  <option value="normal">Bình thường</option>
                  <option value="high">Cao</option>
                  <option value="critical">Khẩn cấp</option>
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="description" className="form-label">Mô tả chi tiết</label>
              <textarea
                id="description"
                className="form-control"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="6"
                placeholder="Vui lòng mô tả chi tiết vấn đề bạn đang gặp phải..."
                required
              ></textarea>
            </div>

            <div className="d-grid">
              <button type="submit" className="btn btn-primary btn-submit-ticket">
                <i className="bi bi-send me-2"></i>Gửi Yêu Cầu
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTicketPage;
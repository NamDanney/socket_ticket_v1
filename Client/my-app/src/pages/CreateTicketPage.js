import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import ticketService from '../api/ticketService';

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
            setCategoryId(response.data[0].category_id); // Chọn mặc định category đầu tiên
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
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tạo ticket.');
    }
  };

  return (
    <div>
      <h2>Tạo Ticket Mới</h2>
      <form onSubmit={handleSubmit}>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {success && <p style={{ color: 'green' }}>{success}</p>}
        <div>
          <label>Tiêu đề:</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Danh mục:</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="" disabled>-- Chọn danh mục --</option>
            {categories.map(cat => (
              <option key={cat.category_id} value={cat.category_id}>
                {cat.category_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Mô tả chi tiết:</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          ></textarea>
        </div>
        <div>
          <label>Độ ưu tiên:</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="low">Thấp</option>
            <option value="normal">Bình thường</option>
            <option value="high">Cao</option>
            <option value="critical">Khẩn cấp</option>
          </select>
        </div>
        <button type="submit">Gửi Yêu Cầu</button>
      </form>
    </div>
  );
};

export default CreateTicketPage;
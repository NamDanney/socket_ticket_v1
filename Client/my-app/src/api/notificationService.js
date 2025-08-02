import axios from 'axios';

const API_URL = 'http://localhost:5001/api/notifications';

const notificationService = {
  // Lấy tất cả thông báo
  getAllNotifications: (token, limit = 50) => {
    return axios.get(`${API_URL}?limit=${limit}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  // Lấy thông báo chưa đọc (giữ nguyên)
  getUnreadNotifications: (token) => {
    return axios.get(`${API_URL}/unread`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  // Đánh dấu tất cả là đã đọc
  markAllAsRead: (token) => {
    return axios.post(`${API_URL}/mark-as-read`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  // Xóa một thông báo
  deleteNotification: (token, notificationId) => {
    return axios.delete(`${API_URL}/${notificationId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  // Xóa tất cả thông báo đã đọc
  deleteAllReadNotifications: (token) => {
    return axios.delete(`${API_URL}/read/all`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }
};

export default notificationService;
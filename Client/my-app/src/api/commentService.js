import axios from 'axios';

const API_URL = 'http://localhost:5001/api/comments';

const getCommentsByTicketId = (ticketId, token) => {
  return axios.get(`${API_URL}/ticket/${ticketId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const createComment = (ticketId, formData, token) => {
  return axios.post(`${API_URL}/ticket/${ticketId}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      // 'Content-Type': 'multipart/form-data' sẽ được axios tự động thiết lập
    },
  });
};

const commentService = {
  getCommentsByTicketId,
  createComment,

  deleteComment: (commentId, token) => {
    return axios.delete(`${API_URL}/${commentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  // Xóa lịch sử trò chuyện cho người dùng hiện tại
  clearChatHistoryForUser: (ticketId, token) => {
    return axios.post(`${API_URL}/ticket/${ticketId}/clear`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }
};

export default commentService;
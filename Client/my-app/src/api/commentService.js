import axios from 'axios';

const API_URL = 'http://localhost:5001/api/comments';

const getCommentsByTicketId = (ticketId, token) => {
  return axios.get(`${API_URL}/ticket/${ticketId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const createComment = (ticketId, commentText, token) => {
  return axios.post(`${API_URL}/ticket/${ticketId}`, { comment_text: commentText }, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const commentService = {
  getCommentsByTicketId,
  createComment,
};

export default commentService;
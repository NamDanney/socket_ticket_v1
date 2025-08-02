import axios from 'axios';

const API_URL = 'http://localhost:5001/api/notifications';

const getUnreadNotifications = (token) => {
  return axios.get(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const notificationService = {
  getUnreadNotifications,
};

export default notificationService;
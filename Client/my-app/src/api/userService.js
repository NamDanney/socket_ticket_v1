import axios from 'axios';

const API_URL = 'http://localhost:5001/api/users';

const updateProfile = (profileData, token) => {
  return axios.put(`${API_URL}/me/profile`, profileData, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

const changePassword = (passwordData, token) => {
  return axios.put(`${API_URL}/me/password`, passwordData, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

const updateAvatar = (formData, token) => {
  return axios.post(`${API_URL}/me/avatar`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${token}`,
    },
  });
};

const userService = {
  updateProfile,
  changePassword,
  updateAvatar,
};

export default userService;
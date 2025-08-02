import axios from 'axios';

const API_URL = 'http://localhost:5001/api/auth';

const register = (username, email, password, fullName) => {
  return axios.post(`${API_URL}/register`, {
    username,
    email,
    password,
    full_name: fullName,
  });
};

const login = (identifier, password) => {
  return axios.post(`${API_URL}/login`, {
    identifier,
    password,
  });
};

const authService = {
  register,
  login,
};

export default authService;
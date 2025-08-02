import axios from 'axios';

const API_URL = 'http://localhost:5001/api/auth';

const login = (identifier, password) => {
  return axios.post(`${API_URL}/login`, { identifier, password });
};

// Gửi yêu cầu OTP
const sendOtp = (userData) => {
  return axios.post(`${API_URL}/register/send-otp`, userData);
};

// Gửi thông tin và OTP để hoàn tất đăng ký
const register = (userDataWithOtp) => {
  return axios.post(`${API_URL}/register`, userDataWithOtp);
};

const authService = {
  login,
  sendOtp,
  register,
};

export default authService;
// import React, { createContext, useState, useEffect } from 'react';
// import authService from '../api/authService';

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [token, setToken] = useState(localStorage.getItem('token'));
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     const storedToken = localStorage.getItem('token');
//     const storedUser = localStorage.getItem('user');
//     if (storedToken && storedUser) {
//       setToken(storedToken);
//       setUser(JSON.parse(storedUser));
//       setIsAuthenticated(true);
//     }
//     setIsLoading(false);
//   }, []);

//   const login = async (identifier, password) => {
//     const response = await authService.login(identifier, password);
//     const { token, user } = response.data; 
//     localStorage.setItem('token', token);
//     localStorage.setItem('user', JSON.stringify(user));
//     setToken(token);
//     setUser(user);
//     setIsAuthenticated(true);
//   };

//   const register = async (username, email, password, fullName) => {
//     await authService.register(username, email, password, fullName);
//   };

//   const logout = () => {
//     localStorage.removeItem('token');
//     localStorage.removeItem('user');
//     setToken(null);
//     setUser(null);
//     setIsAuthenticated(false);
//   };

//   return (
//     <AuthContext.Provider
//       value={{ user, token, isAuthenticated, isLoading, login, register, logout }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export default AuthContext;



import React, { createContext, useState, useEffect } from 'react';
import authService from '../api/authService';
import axios from 'axios';
import { useContext } from 'react';
import SocketContext from './SocketContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { socket } = useContext(SocketContext);

  // Polling kiểm tra trạng thái hoạt động mỗi 15 giây
  useEffect(() => {
    let interval;
    const checkActive = async () => {
      if (token && user) {
        try {
          // Tạo API mới: /api/users/me (trả về user hiện tại, ai cũng gọi được)
          const res = await axios.get(
            `http://localhost:5001/api/users/me`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (res.data && res.data.is_active === 0) {
            logout();
            window.location.href = '/login';
          }
        } catch (err) {
          logout();
          window.location.href = '/login';
        }
      }
    };
    if (token && user) {
      interval = setInterval(checkActive, 15000); // 15 giây kiểm tra 1 lần
    }
    return () => clearInterval(interval);
  }, [token, user]);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const login = async (identifier, password) => {
    const response = await authService.login(identifier, password);
    const { token, user } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setToken(token);
    setUser(user);
    setIsAuthenticated(true);
  };

  const register = async (username, email, password, fullName) => {
    await authService.register(username, email, password, fullName);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (socket) {
      const handleForceLogout = () => {
        alert('Bạn đã bị đăng xuất từ xa bởi quản trị viên.');
        logout();
        window.location.href = '/login';
      };
      socket.on('force_logout', handleForceLogout);
      return () => socket.off('force_logout', handleForceLogout);
    }
  }, [socket]);

  useEffect(() => {
  if (isAuthenticated && user && socket) {
    socket.emit('register_user', user.id);
  }
}, [isAuthenticated, user, socket]);

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
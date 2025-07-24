const express = require('express');
const cors = require('cors');
require('dotenv').config();
const http = require('http'); // Import http
const { Server } = require("socket.io"); // Import Server từ socket.io
const db = require('./config/db'); // Import kết nối db
const authRoutes = require('./routes/authRoutes'); // Import auth routes
const ticketRoutes = require('./routes/ticketRoutes'); // Import ticket routes
const commentRoutes = require('./routes/commentRoutes'); // Import comment routes
const notificationRoutes = require('./routes/notificationRoutes'); // Import notification routes
const userRoutes = require('./routes/userRoutes'); // Import user routes  
const reportRoutes = require('./routes/reportRoutes'); // Import report routes
const departmentRoutes = require('./routes/departmentRoutes'); // Import department routes
const technicianRoutes = require('./routes/technicianRoutes'); // Import technician routes
const categoryRoutes = require('./routes/categoryRoutes'); // Import category routes
const websocketSessionRoutes = require('./routes/websocketSessionRoutes'); // Import websocket session routes
const customerRoutes = require('./routes/customerRoutes');
const WebsocketSession = require('./models/websocketSessionModel');
const app = express();
const server = http.createServer(app); // TẠO SERVER HTTP

// CẤU HÌNH SOCKET.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // Cho phép client React kết nối
    methods: ["GET", "POST"]
  }
});

// Middlewares
app.use(cors()); // Cho phép client kết nối tới
app.use(express.json()); // Cho phép đọc body dạng JSON



// Gắn io vào app để các controller có thể sử dụng
app.set('socketio', io);

// Xử lý kết nối Socket.IO
io.on('connection', (socket) => {
  console.log('Một người dùng đã kết nối:', socket.id);

  // Khi client đăng ký user_id (sau khi đăng nhập)
  socket.on('register_user', async (userId) => {
    await WebsocketSession.createOrUpdate({ session_id: socket.id, user_id: userId, socket_id: socket.id });
    socket.join(`user_${userId}`);
    console.log(`User ${socket.id} đã đăng ký nhận thông báo cho user_id: ${userId}`);
  });

  // Cập nhật last_activity mỗi khi có heartbeat từ client
  socket.on('heartbeat', async () => {
    await WebsocketSession.updateActivity(socket.id);
  });

  // Khi ngắt kết nối
  socket.on('disconnect', async () => {
    await WebsocketSession.deactivate(socket.id);
    console.log('Người dùng đã ngắt kết nối:', socket.id);
  });
});


// Route kiểm tra server
app.get('/', (req, res) => {
  res.send('API Server is running...');
});

// Sử dụng các routes
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', userRoutes); // Sử dụng user routes
app.use('/api/reports', reportRoutes);
app.use('/api/departments', departmentRoutes); // Sử dụng department routes
app.use('/api/technicians', technicianRoutes); // Sử dụng technician routes
app.use('/api/categories', categoryRoutes); // Sử dụng category routes
app.use('/api/websocket-sessions', websocketSessionRoutes); // Sử dụng websocket session routes
app.use('/api/customers', customerRoutes);

const PORT = process.env.PORT || 5001;

// Kiểm tra kết nối CSDL và khởi động server
db.getConnection()
  .then(connection => {
    console.log('Kết nối đến CSDL thành công');
    connection.release(); // Trả kết nối về pool
    server.listen(PORT, () => { // Dùng server.listen thay vì app.listen
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch(error => {
    console.error('Không thể kết nối đến CSDL:', error);
    process.exit(1);
  });
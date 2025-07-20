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

  // Lắng nghe sự kiện client gửi user_id để đăng ký nhận thông báo
  socket.on('register_user', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${socket.id} đã đăng ký nhận thông báo cho user_id: ${userId}`);
  });

  // Lắng nghe sự kiện khi người dùng tham gia vào phòng của một ticket
  socket.on('join_ticket_room', (ticketId) => {
    socket.join(`ticket_${ticketId}`);
    console.log(`User ${socket.id} đã tham gia phòng ticket_${ticketId}`);
  });

  // Lắng nghe sự kiện khi người dùng rời phòng
  socket.on('leave_ticket_room', (ticketId) => {
    socket.leave(`ticket_${ticketId}`);
    console.log(`User ${socket.id} đã rời phòng ticket_${ticketId}`);
  });

  socket.on('disconnect', () => {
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
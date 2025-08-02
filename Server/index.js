const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path'); 
require('dotenv').config();
const db = require('./config/db'); 
const authRoutes = require('./routes/authRoutes'); 
const ticketRoutes = require('./routes/ticketRoutes'); 
const commentRoutes = require('./routes/commentRoutes'); 
const notificationRoutes = require('./routes/notificationRoutes'); 
const userRoutes = require('./routes/userRoutes'); 
const reportRoutes = require('./routes/reportRoutes'); 
const departmentRoutes = require('./routes/departmentRoutes'); 
const technicianRoutes = require('./routes/technicianRoutes'); 
const categoryRoutes = require('./routes/categoryRoutes'); 
const websocketSessionRoutes = require('./routes/websocketSessionRoutes');
const customerRoutes = require('./routes/customerRoutes');
const activityRoutes = require('./routes/activityRoutes'); 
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

// Phục vụ các file tĩnh từ thư mục 'public/uploads'
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));


// Gắn io vào app để các controller có thể sử dụng
app.set('socketio', io);

// --- XỬ LÝ KẾT NỐI SOCKET.IO ---
io.on('connection', (socket) => {
  console.log('Một người dùng đã kết nối:', socket.id);

  // Khi client đăng ký user_id (sau khi đăng nhập)
  socket.on('register_user', async (userId) => {
    await WebsocketSession.createOrUpdate({ session_id: socket.id, user_id: userId, socket_id: socket.id });
    socket.join(`user_${userId}`);
    console.log(`User ${socket.id} đã đăng ký nhận thông báo cho user_id: ${userId}`);
  });

  // Khi client tham gia vào phòng chat của một ticket
  socket.on('join_ticket_room', (ticketId) => {
    socket.join(`ticket_${ticketId}`);
    console.log(`User ${socket.id} đã tham gia phòng chat của ticket: ${ticketId}`);
  });

  // Khi client rời khỏi phòng chat của một ticket
  socket.on('leave_ticket_room', (ticketId) => {
    socket.leave(`ticket_${ticketId}`);
    console.log(`User ${socket.id} đã rời phòng chat của ticket: ${ticketId}`);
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
app.use('/api/users', userRoutes); 
app.use('/api/reports', reportRoutes);
app.use('/api/departments', departmentRoutes); 
app.use('/api/technicians', technicianRoutes); 
app.use('/api/categories', categoryRoutes); 
app.use('/api/websocket-sessions', websocketSessionRoutes); 
app.use('/api/customers', customerRoutes);
app.use('/api/activity', activityRoutes);
const slaRoutes = require('./routes/slaRoutes');
const { startSlaChecker } = require('./services/slaChecker'); 

app.use('/api/sla', slaRoutes);

const PORT = process.env.PORT || 5001;

// Kiểm tra kết nối CSDL và khởi động server
db.getConnection()
  .then(connection => {
    console.log('Kết nối đến CSDL thành công');
    connection.release(); // Trả kết nối về pool
    server.listen(PORT, () => {
      console.log(`Server đang chạy trên cổng ${PORT}`);
      startSlaChecker(); // Khởi động service kiểm tra SLA
    });
  })
  .catch(err => {
    console.error('Không thể kết nối đến CSDL:', err);
    process.exit(1);
  });
const Ticket = require('../models/ticketModel');
const db = require('../config/db'); // Import db để truy vấn bảng customers

// Lấy tất cả tickets
exports.getAllTickets = async (req, res) => {
  try {
    // Truyền thông tin user vào model để lọc
    const tickets = await Ticket.getAll(req.user);
    res.json(tickets);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách ticket:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy tất cả các danh mục
exports.getAllCategories = async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM categories WHERE is_active = TRUE ORDER BY category_name ASC');
    res.json(categories);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách danh mục:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy tất cả các trạng thái ticket
exports.getAllStatuses = async (req, res) => {
  try {
    const [statuses] = await db.query('SELECT * FROM ticket_statuses ORDER BY order_index ASC');
    res.json(statuses);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách trạng thái:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy chi tiết một ticket
exports.getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.getById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Không tìm thấy ticket.' });
    }
    res.json(ticket);
  } catch (error) {
    console.error('Lỗi khi lấy chi tiết ticket:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Cập nhật trạng thái ticket
exports.updateTicketStatus = async (req, res) => {
  try {
    const { status_id } = req.body;
    const { id } = req.params;

    await Ticket.updateStatus(id, status_id);

    // Lấy thông tin chi tiết đã cập nhật để phát sự kiện
    const updatedTicketForDetail = await Ticket.getById(id);
    const updatedTicketForDashboard = await Ticket.getDashboardDetailsById(id);

    // Phát sự kiện real-time
    const io = req.app.get('socketio');
    // Gửi đến phòng ticket cụ thể để cập nhật trang chi tiết
    io.to(`ticket_${id}`).emit('ticket_status_updated', updatedTicketForDetail);
    // Gửi đến tất cả mọi người để cập nhật dashboard
    io.emit('ticket_list_updated', updatedTicketForDashboard);

    res.json({ message: 'Cập nhật trạng thái thành công.' });
  } catch (error) {
    console.error('Lỗi khi cập nhật trạng thái ticket:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Tạo một ticket mới
exports.createTicket = async (req, res) => {
  try {
    const { subject, description, category_id, priority } = req.body;
    const userId = req.user.id; // Lấy user_id từ middleware xác thực

    // 1. Tìm customer_id tương ứng với user_id
    const [customerRows] = await db.query('SELECT customer_id FROM customers WHERE user_id = ?', [userId]);
    if (customerRows.length === 0) {
      return res.status(403).json({ message: 'Người dùng này không phải là khách hàng và không thể tạo ticket.' });
    }
    const customer_id = customerRows[0].customer_id;

    // 2. Tạo một mã ticket duy nhất (ví dụ: TKT-20240521-XXXX)
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
    const ticket_number = `TKT-${dateStr}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // 3. Chuẩn bị dữ liệu ticket mới
    const newTicket = {
      ticket_number,
      customer_id,
      category_id,
      priority: priority || 'normal',
      subject,
      description,
      status_id: 1 // Mặc định là trạng thái 'Mới'
    };

    const ticketId = await Ticket.create(newTicket);
    
    // Lấy thông tin chi tiết của ticket vừa tạo
    const newTicketDetails = await Ticket.getDashboardDetailsById(ticketId);

    // Phát sự kiện real-time cho tất cả client
    const io = req.app.get('socketio');
    io.emit('new_ticket_created', newTicketDetails);

    res.status(201).json({ message: 'Tạo ticket thành công!', ticketId });

  } catch (error) {
    console.error('Lỗi khi tạo ticket:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};
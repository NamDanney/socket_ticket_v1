const Ticket = require('../models/ticketModel');
const SlaPolicy = require('../models/slaModel'); 
const db = require('../config/db'); 

// Lấy tất cả tickets
exports.getAllTickets = async (req, res) => {
  try {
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

    // --- CẬP NHẬT SLA KHI ĐÓNG TICKET (ĐÂY LÀ VỊ TRÍ ĐÚNG) ---
    const [statusRows] = await db.query('SELECT is_closed FROM ticket_statuses WHERE status_id = ?', [status_id]);
    if (statusRows.length > 0 && statusRows[0].is_closed) {
      await db.query('UPDATE ticket_sla SET resolved_at = NOW() WHERE ticket_id = ? AND resolved_at IS NULL', [id]);
    }
    // --- KẾT THÚC CẬP NHẬT SLA ---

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

    // 1. Tìm customer_id và subscription_type tương ứng với user_id
    const [customerRows] = await db.query('SELECT customer_id, subscription_type FROM customers WHERE user_id = ?', [userId]);
    if (customerRows.length === 0) {
      return res.status(403).json({ message: 'Người dùng này không phải là khách hàng và không thể tạo ticket.' });
    }
    const customer_id = customerRows[0].customer_id;
    const customer_type = customerRows[0].subscription_type;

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

    // --- LOGIC ÁP DỤNG SLA ---
    try {
      const ticketPriority = priority || 'normal';
      const matchedPolicy = await SlaPolicy.findMatch(customer_type, ticketPriority);

      if (matchedPolicy) {
        const now = new Date();
        const responseDue = new Date(now.getTime() + matchedPolicy.response_time_hours * 60 * 60 * 1000);
        const resolutionDue = new Date(now.getTime() + matchedPolicy.resolution_time_hours * 60 * 60 * 1000);

        await db.query(
          'INSERT INTO ticket_sla (ticket_id, sla_id, response_due, resolution_due) VALUES (?, ?, ?, ?)',
          [ticketId, matchedPolicy.sla_id, responseDue, resolutionDue]
        );
      }
    } catch (slaError) {
      console.error(`Lỗi khi áp dụng SLA cho ticket ${ticketId}:`, slaError);
      // Không block quá trình tạo ticket, chỉ log lỗi
    }
    // --- KẾT THÚC LOGIC SLA ---
    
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
// Học Thêm 
//Phân công kỹ thuật viên cho ticket
exports.assignTechnician = async (req, res) => {
  try {
    const { id } = req.params;
    let { technician_id } = req.body; // Thực tế là user_id của technician

    // Tìm technician_id từ user_id
    const [rows] = await db.query('SELECT technician_id FROM technicians WHERE user_id = ?', [technician_id]);
    if (rows.length === 0) {
      console.error('Không tìm thấy kỹ thuật viên phù hợp:', technician_id);
      return res.status(400).json({ message: 'Không tìm thấy kỹ thuật viên phù hợp.' });
    }
    const realTechnicianId = rows[0].technician_id;

    // Lấy giá trị cũ trước khi update (nếu muốn)
    const [oldRows] = await db.query('SELECT assigned_technician_id FROM tickets WHERE ticket_id = ?', [id]);
    const oldTechnicianId = oldRows.length > 0 ? oldRows[0].assigned_technician_id : null;

    await db.query('UPDATE tickets SET assigned_technician_id = ? WHERE ticket_id = ?', [realTechnicianId, id]);

    // Ghi log lịch sử phân công kỹ thuật viên
    await db.query(
      'INSERT INTO ticket_history (ticket_id, changed_by, field_name, old_value, new_value, change_reason, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [
        id,
        req.user.id,
        'assigned_technician_id',
        oldTechnicianId,
        realTechnicianId,
        'Phân công kỹ thuật viên'
      ]
    );

    // Phát sự kiện realtime
    const io = req.app.get('socketio');
    io.emit('ticket_assigned', { ticket_id: id, technician_id: realTechnicianId });
    res.json({ message: 'Phân công kỹ thuật viên thành công.' });
  } catch (error) {
    console.error('Lỗi phân công kỹ thuật viên:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.getTicketHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM ticket_history WHERE ticket_id = ? ORDER BY created_at DESC', [id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;
    // Xóa lịch sử, bình luận, file đính kèm liên quan trước (nếu có)
    await db.query('DELETE FROM ticket_history WHERE ticket_id = ?', [id]);
    await db.query('DELETE FROM ticket_comments WHERE ticket_id = ?', [id]);
    await db.query('DELETE FROM ticket_attachments WHERE ticket_id = ?', [id]);
    await db.query('DELETE FROM notifications WHERE ticket_id = ?', [id]);
    await db.query('DELETE FROM ticket_sla WHERE ticket_id = ?', [id]);
    // Xóa ticket
    await db.query('DELETE FROM tickets WHERE ticket_id = ?', [id]);
    res.json({ message: 'Xóa ticket thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Thêm hàm mới này
exports.getUnassignedTickets = async (req, res) => {
  try {
    const sql = `
      SELECT t.ticket_id, t.subject, t.created_at, u.full_name as customer_name
      FROM tickets t
      JOIN customers c ON t.customer_id = c.customer_id
      JOIN users u ON c.user_id = u.user_id
      WHERE t.assigned_technician_id IS NULL
      ORDER BY t.created_at DESC
      LIMIT 5
    `;
    const [tickets] = await db.query(sql);
    res.json(tickets);
  } catch (error) {
    console.error('Lỗi khi lấy ticket chưa phân công:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

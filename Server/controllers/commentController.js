const Comment = require('../models/commentModel');
const Ticket = require('../models/ticketModel');
const Notification = require('../models/notificationModel');
const db = require('../config/db');

// Lấy tất cả bình luận cho một ticket
exports.getComments = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const currentUserId = req.user.id; // Lấy user ID của người đang xem
    const comments = await Comment.getByTicketId(ticketId, currentUserId);
    res.json(comments);
  } catch (error) {
    console.error('Lỗi khi lấy bình luận:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Tạo một bình luận mới
exports.createComment = async (req, res) => {
  const ticketId = req.params.ticketId;
  const userId = req.user.id;
  const { comment_text } = req.body;
  const files = req.files; // Lấy file từ multer

  // Phải có nội dung hoặc file đính kèm
  if (!comment_text?.trim() && (!files || files.length === 0)) {
    return res.status(400).json({ message: 'Nội dung tin nhắn hoặc file đính kèm không được để trống.' });
  }

  try {
    // Xử lý file đính kèm
    let attachments = null;
    if (files && files.length > 0) {
      attachments = files.map(file => `/uploads/chat_attachments/${file.filename}`);
    }

    // Bước 1: Tạo bình luận với cả text và attachments
    const newComment = { 
      ticket_id: ticketId, 
      user_id: userId, 
      comment_text: comment_text || '', 
      attachments: attachments 
    };
    const commentId = await Comment.create(newComment);
    const createdComment = await Comment.getById(commentId);

    // --- CẬP NHẬT SLA KHI CÓ PHẢN HỒI ĐẦU TIÊN ---
    if (req.user.role === 'Technician' || req.user.role === 'Admin') {
      await db.query('UPDATE ticket_sla SET first_response_at = NOW() WHERE ticket_id = ? AND first_response_at IS NULL', [ticketId]);
    }
    // --- KẾT THÚC CẬP NHẬT SLA ---

    // Bước 2: Phát sự kiện bình luận mới qua Socket.IO
    const io = req.app.get('socketio');
    io.to(`ticket_${ticketId}`).emit('new_comment', createdComment);

    // Bước 3: Logic tạo thông báo (được bọc trong try...catch riêng để không ảnh hưởng đến kết quả trả về)
    try {
      const ticket = await Ticket.getById(ticketId);
      if (ticket) {
        const currentUser = req.user;
        let notificationRecipientId;

        // Logic xác định người nhận thông báo được làm lại hoàn toàn cho rõ ràng
        const commenterId = String(currentUser.id);
        const customerId = String(ticket.customer_user_id);
        const technicianId = ticket.technician_user_id ? String(ticket.technician_user_id) : null;

        if (commenterId === customerId) {
          // Nếu người bình luận là khách hàng, người nhận là kỹ thuật viên (nếu có)
          notificationRecipientId = technicianId;
        } else {
          // Nếu người bình luận là nhân viên (Admin/Tech), người nhận là khách hàng
          notificationRecipientId = customerId;
        }

        // Tạo và gửi thông báo nếu có người nhận và người nhận không phải là chính mình
        if (notificationRecipientId && notificationRecipientId !== commenterId) {
          const newNotification = {
            user_id: notificationRecipientId,
            ticket_id: ticketId,
            type: 'new_comment',
            title: `Bình luận mới trong ticket #${ticket.ticket_number}`,
            message: `${currentUser.full_name}: "${comment_text.substring(0, 50)}..."`
          };
          
          const notificationId = await Notification.create(newNotification);
          const createdNotification = await Notification.getById(notificationId);
          
          io.to(`user_${notificationRecipientId}`).emit('new_notification', createdNotification);
        }
      }
    } catch (notificationError) {
      // Ghi lại lỗi tạo thông báo nhưng không làm sập yêu cầu chính
      console.error('Lỗi khi tạo thông báo (không ảnh hưởng đến bình luận):', notificationError);
    }

    // Bước 4: Trả về thành công cho client
    res.status(201).json({ message: 'Bình luận đã được thêm.', comment: createdComment });

  } catch (error) {
    console.error('Lỗi nghiêm trọng khi tạo bình luận:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ khi tạo bình luận.' });
  }
};

// Xóa một bình luận
exports.deleteComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const currentUser = req.user;

    // Lấy thông tin bình luận để kiểm tra quyền và lấy ticket_id
    const comment = await Comment.getById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Không tìm thấy bình luận.' });
    }

    // Chỉ Admin hoặc chính người viết mới được xóa
    if (String(comment.author_user_id) !== String(currentUser.id) && currentUser.role !== 'Admin') {
      return res.status(403).json({ message: 'Bạn không có quyền xóa bình luận này.' });
    }

    // Thực hiện xóa
    await Comment.delete(commentId);

    // Phát sự kiện qua Socket.IO để client cập nhật UI
    const io = req.app.get('socketio');
    io.to(`ticket_${comment.ticket_id}`).emit('comment_deleted', { comment_id: commentId });

    res.json({ message: 'Xóa bình luận thành công.' });
  } catch (error) {
    console.error('Lỗi khi xóa bình luận:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa TOÀN BỘ bình luận của một ticket (chỉ Admin)
exports.deleteAllCommentsForTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;

    // Chỉ Admin mới có quyền thực hiện hành động này
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Bạn không có quyền thực hiện hành động này.' });
    }

    // Thực hiện xóa
    await Comment.deleteByTicketId(ticketId);

    // Phát sự kiện qua Socket.IO để client cập nhật UI
    const io = req.app.get('socketio');
    io.to(`ticket_${ticketId}`).emit('chat_cleared', { ticket_id: ticketId });

    res.json({ message: 'Toàn bộ lịch sử trò chuyện đã được xóa.' });
  } catch (error) {
    console.error('Lỗi khi xóa toàn bộ bình luận:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa lịch sử trò chuyện CHO NGƯỜI DÙNG HIỆN TẠI
exports.clearChatHistoryForUser = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const userId = req.user.id;

    // Sử dụng INSERT...ON DUPLICATE KEY UPDATE để tạo mới hoặc cập nhật thời gian xóa
    const sql = `
      INSERT INTO chat_history_deletions (user_id, ticket_id)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE deleted_until = CURRENT_TIMESTAMP
    `;
    
    await db.query(sql, [userId, ticketId]);

    res.json({ message: 'Lịch sử trò chuyện của bạn đã được xóa.' });
  } catch (error) {
    console.error('Lỗi khi xóa lịch sử trò chuyện:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};
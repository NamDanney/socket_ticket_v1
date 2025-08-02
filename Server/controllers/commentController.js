const Comment = require('../models/commentModel');
const Ticket = require('../models/ticketModel');
const Notification = require('../models/notificationModel');

// Lấy tất cả bình luận của một ticket
exports.getCommentsByTicketId = async (req, res) => {
  try {
    const comments = await Comment.getByTicketId(req.params.ticketId);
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

  try {
    // Bước 1: Tạo bình luận
    const newComment = { ticket_id: ticketId, user_id: userId, comment_text };
    const commentId = await Comment.create(newComment);
    const createdComment = await Comment.getById(commentId);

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
import React, { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext'; // Import SocketContext
import ticketService from '../api/ticketService';
import commentService from '../api/commentService';

const TicketDetailPage = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [statuses, setStatuses] = useState([]); // State cho danh sách trạng thái
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token, user } = useContext(AuthContext); // Lấy user từ AuthContext
  const socket = useContext(SocketContext); // Lấy socket từ context

  useEffect(() => {
    // Hàm lấy dữ liệu ban đầu
    const fetchInitialData = async () => {
      try {
        if (token) {
          const [ticketResponse, commentsResponse, statusesResponse] = await Promise.all([
            ticketService.getTicketById(id, token),
            commentService.getCommentsByTicketId(id, token),
            ticketService.getAllStatuses(token) // Lấy tất cả trạng thái
          ]);
          setTicket(ticketResponse.data);
          setComments(commentsResponse.data);
          setStatuses(statusesResponse.data); // Cập nhật danh sách trạng thái
        }
      } catch (err) {
        setError('Không thể tải thông tin chi tiết ticket.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();

    // Thiết lập Socket.IO
    if (socket) {
      // 1. Tham gia vào phòng của ticket
      socket.emit('join_ticket_room', id);

      // 2. Lắng nghe sự kiện có bình luận mới
      const handleNewComment = (comment) => {
        setComments((prevComments) => [...prevComments, comment]);
      };
      // Lắng nghe sự kiện cập nhật trạng thái
      const handleStatusUpdate = (updatedTicket) => {
        setTicket(updatedTicket);
      };

      socket.on('new_comment', handleNewComment);
      socket.on('ticket_status_updated', handleStatusUpdate);

      // 3. Dọn dẹp khi component bị hủy
      return () => {
        socket.emit('leave_ticket_room', id);
        socket.off('new_comment', handleNewComment);
        socket.off('ticket_status_updated', handleStatusUpdate);
      };
    }
  }, [id, token, socket]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      // Gửi bình luận lên server, server sẽ phát sự kiện lại cho chúng ta
      await commentService.createComment(id, newComment, token);
      setNewComment(''); // Xóa nội dung trong form
      // Không cần tải lại bình luận ở đây nữa!
    } catch (err) {
      console.error("Lỗi khi gửi bình luận:", err);
      alert("Không thể gửi bình luận. Vui lòng thử lại.");
    }
  };

  const handleStatusChange = async (e) => {
    const newStatusId = e.target.value;
    try {
      await ticketService.updateTicketStatus(id, newStatusId, token);
      // Không cần làm gì ở đây, socket sẽ lo việc cập nhật UI
    } catch (err) {
      console.error("Lỗi khi cập nhật trạng thái:", err);
      alert("Không thể cập nhật trạng thái. Vui lòng thử lại.");
    }
  };

  if (loading) {
    return <div>Đang tải...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>{error}</div>;
  }

  if (!ticket) {
    return <div>Không tìm thấy ticket.</div>;
  }

  return (
    <div>
      <h2>Chi tiết Ticket: {ticket.ticket_number}</h2>
      <div style={{ textAlign: 'left', maxWidth: '800px', margin: 'auto', padding: '1rem', border: '1px solid #ccc', borderRadius: '5px' }}>
        <p><strong>Tiêu đề:</strong> {ticket.subject}</p>
        <p><strong>Khách hàng:</strong> {ticket.customer_name} ({ticket.customer_email})</p>
        <div>
          <strong>Trạng thái:</strong>{' '}
          {user && ['Admin', 'Technician'].includes(user.role) ? (
            <select value={ticket.status_id} onChange={handleStatusChange}>
              {statuses.map(status => (
                <option key={status.status_id} value={status.status_id}>
                  {status.status_name}
                </option>
              ))}
            </select>
          ) : (
            <span style={{ color: ticket.color_code, fontWeight: 'bold' }}>{ticket.status_name}</span>
          )}
        </div>
        <p><strong>Độ ưu tiên:</strong> {ticket.priority}</p>
        <p><strong>Danh mục:</strong> {ticket.category_name}</p>
        <p><strong>Kỹ thuật viên xử lý:</strong> {ticket.technician_name || 'Chưa được gán'}</p>
        <p><strong>Ngày tạo:</strong> {new Date(ticket.created_at).toLocaleString()}</p>
        <hr />
        <h3>Mô tả chi tiết:</h3>
        <p style={{ whiteSpace: 'pre-wrap' }}>{ticket.description}</p>
      </div>

      <div style={{ textAlign: 'left', maxWidth: '800px', margin: '2rem auto' }}>
        <h3>Trao đổi</h3>
        <div className="comment-list" style={{ border: '1px solid #eee', padding: '1rem', marginBottom: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
          {comments.length > 0 ? (
            comments.map(comment => (
              <div key={comment.comment_id} style={{ borderBottom: '1px solid #f0f0f0', padding: '0.5rem 0' }}>
                <p><strong>{comment.author_name}</strong> <span style={{ fontSize: '0.8em', color: '#888' }}>({new Date(comment.created_at).toLocaleString()})</span></p>
                <p>{comment.comment_text}</p>
              </div>
            ))
          ) : (
            <p>Chưa có bình luận nào.</p>
          )}
        </div>
        <form onSubmit={handleCommentSubmit}>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Nhập bình luận của bạn..."
            required
            style={{ width: '100%', minHeight: '80px', padding: '0.5rem' }}
          ></textarea>
          <button type="submit" style={{ marginTop: '0.5rem' }}>Gửi bình luận</button>
        </form>
      </div>
    </div>
  );
};

export default TicketDetailPage;
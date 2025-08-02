import React, { useEffect, useState, useContext, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext';
import ticketService from '../api/ticketService';
import commentService from '../api/commentService';
import '../styles/TicketDetailPage.css';
import '../styles/DashboardPage.css';
import SlaCountdown from '../components/SlaCountdown'; 

const TicketDetailPage = () => {
  const { id } = useParams();
  const { token, user } = useContext(AuthContext);
  const socket = useContext(SocketContext);
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]); // State mới cho file
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statuses, setStatuses] = useState([]);
  const [lightboxImage, setLightboxImage] = useState(null); // State mới để quản lý ảnh đang xem
  const chatContainerRef = useRef(null);
  const fileInputRef = useRef(null);

  const priorityMap = { low: 'Thấp', normal: 'Bình thường', high: 'Cao', critical: 'Khẩn cấp' };
  const priorityClassMap = { low: 'secondary', normal: 'primary', high: 'warning', critical: 'danger' };

  // Luôn scroll xuống khi có tin nhắn mới
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [comments]);

  // Tách riêng useEffect để lấy dữ liệu ban đầu
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        if (token) {
          const [ticketResponse, commentsResponse, statusesResponse] = await Promise.all([
            ticketService.getTicketById(id, token),
            commentService.getCommentsByTicketId(id, token),
            ticketService.getAllStatuses(token)
          ]);
          setTicket(ticketResponse.data);
          setComments(commentsResponse.data);
          setStatuses(statusesResponse.data);
        }
      } catch (err) {
        setError('Không thể tải thông tin chi tiết ticket.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [id, token]); // Chỉ phụ thuộc vào id và token

  // Tách riêng useEffect để quản lý socket, chỉ phụ thuộc vào socket và id
  useEffect(() => {
    if (socket) {
      socket.emit('join_ticket_room', id);

      const handleNewComment = (comment) => {
        setComments((prev) => [...prev, comment]);
      };
      const handleStatusUpdate = (updatedTicket) => {
        setTicket(updatedTicket);
      };
      const handleCommentDeleted = ({ comment_id }) => {
        setComments(prev => prev.filter(c => c.comment_id !== comment_id));
      };
      const handleChatCleared = () => {
        setComments([]);
      };

      socket.on('new_comment', handleNewComment);
      socket.on('ticket_status_updated', handleStatusUpdate);
      socket.on('comment_deleted', handleCommentDeleted);
      socket.on('chat_cleared', handleChatCleared);

      return () => {
        socket.emit('leave_ticket_room', id);
        socket.off('new_comment', handleNewComment);
        socket.off('ticket_status_updated', handleStatusUpdate);
        socket.off('comment_deleted', handleCommentDeleted);
        socket.off('chat_cleared', handleChatCleared);
      };
    }
  }, [id, socket]); // Chỉ phụ thuộc vào id và socket

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() && selectedFiles.length === 0) return;

    const formData = new FormData();
    formData.append('comment_text', newComment);
    selectedFiles.forEach(file => {
      formData.append('attachments', file);
    });

    try {
      await commentService.createComment(id, formData, token);
      setNewComment('');
      setSelectedFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = null;
      }
    } catch (err) {
      alert(err.response?.data?.message || "Không thể gửi tin nhắn. Vui lòng thử lại.");
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (selectedFiles.length + files.length > 5) {
      alert('Bạn chỉ có thể tải lên tối đa 5 ảnh.');
      return;
    }
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleRemovePreview = (fileToRemove) => {
    setSelectedFiles(prev => prev.filter(file => file !== fileToRemove));
  };

  const handleStatusChange = async (e) => {
    const newStatusId = e.target.value;
    try {
      await ticketService.updateTicketStatus(id, newStatusId, token);
    } catch (err) {
      alert("Không thể cập nhật trạng thái. Vui lòng thử lại.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tin nhắn này không?')) {
      try {
        await commentService.deleteComment(commentId, token);
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể xóa tin nhắn.');
      }
    }
  };

  const handleClearChatHistory = async () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa lịch sử trò chuyện trên màn hình của mình không?\n\nLưu ý: Những người khác vẫn sẽ thấy toàn bộ lịch sử.')) {
      try {
        await commentService.clearChatHistoryForUser(id, token);
        // Xóa toàn bộ comment trên UI ngay lập tức
        setComments([]);
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể xóa lịch sử trò chuyện.');
      }
    }
  };

  if (loading) return <div className="d-flex justify-content-center align-items-center vh-100"><div className="spinner-border" role="status"><span className="visually-hidden">Loading...</span></div></div>;
  if (error) return <div className="container mt-5"><div className="alert alert-danger">{error}</div></div>;
  if (!ticket) return <div className="container mt-5"><div className="alert alert-warning">Không tìm thấy ticket.</div></div>;

  return (
    <div className="ticket-detail-page">
      {/* --- MODAL XEM ẢNH (LIGHTBOX) --- */}
      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <button className="lightbox-close-btn">&times;</button>
          <img 
            src={lightboxImage} 
            alt="Lightbox" 
            className="lightbox-image" 
            onClick={(e) => e.stopPropagation()} // Ngăn không cho modal đóng khi click vào ảnh
          />
        </div>
      )}

      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="ticket-header">
            <h2 className="mb-1">Ticket: #{ticket.ticket_number}</h2>
            <p className="text-muted">{ticket.subject}</p>
          </div>
          <Link to="/" className="btn btn-outline-secondary">
            <i className="bi bi-arrow-left me-2"></i>Quay lại Dashboard
          </Link>
        </div>

        <div className="row">
          {/* Cột trái: Thông tin & Mô tả */}
          <div className="col-lg-5">
            <div className="card info-card">
              <div className="card-header"><h5 className="mb-0">Thông tin chi tiết</h5></div>
              <div className="card-body">
                <div className="info-grid">
                  <div className="info-item">
                    <span className="info-label">Trạng thái</span>
                    <span className="info-value">
                      <span className="status-badge" style={{ '--status-color': ticket.color_code, '--status-bg-color': `${ticket.color_code}20` }}>
                        {ticket.status_name}
                      </span>
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Độ ưu tiên</span>
                    <span className="info-value">
                      <span className={`priority-badge bg-${priorityClassMap[ticket.priority] || 'secondary'}`}>
                        {priorityMap[ticket.priority] || ticket.priority}
                      </span>
                    </span>
                  </div>
                  <div className="info-item"><span className="info-label">Khách hàng</span><span className="info-value">{ticket.customer_name}</span></div>
                  <div className="info-item"><span className="info-label">Email</span><span className="info-value">{ticket.customer_email}</span></div>
                  <div className="info-item"><span className="info-label">Kỹ thuật viên</span><span className="info-value">{ticket.technician_name || 'Chưa gán'}</span></div>
                  <div className="info-item"><span className="info-label">Danh mục</span><span className="info-value">{ticket.category_name}</span></div>
                  
                  {/* --- THAY THẾ HIỂN THỊ SLA BẰNG COMPONENT ĐẾM NGƯỢC --- */}
                  {ticket.response_due && (
                    <>
                      <SlaCountdown 
                        label="Hạn phản hồi" 
                        dueDate={ticket.response_due} 
                        completedAt={ticket.first_response_at} 
                      />
                      <SlaCountdown 
                        label="Hạn giải quyết" 
                        dueDate={ticket.resolution_due} 
                        completedAt={ticket.resolved_at} 
                      />
                    </>
                  )}
                </div>
              </div>
            </div>

            {user && ['Admin', 'Technician'].includes(user.role) && (
              <div className="card info-card">
                <div className="card-header"><h5 className="mb-0">Hành động</h5></div>
                <div className="card-body">
                  <label htmlFor="status-select" className="form-label">Cập nhật trạng thái</label>
                  <select id="status-select" className="form-select" value={ticket.status_id} onChange={handleStatusChange}>
                    {statuses.map(status => (
                      <option key={status.status_id} value={status.status_id}>{status.status_name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="card description-card">
              <div className="card-header"><h5 className="mb-0">Mô tả ban đầu</h5></div>
              <div className="card-body">{ticket.description}</div>
            </div>
          </div>

          {/* Cột phải: Giao diện Chat */}
          <div className="col-lg-7">
            <div className="card chat-card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Lịch sử trao đổi</h5>
                {/* Nút xóa hiển thị cho tất cả mọi người */}
                <button 
                  className="btn btn-sm btn-outline-danger" 
                  title="Xóa lịch sử trò chuyện cho bạn"
                  onClick={handleClearChatHistory}
                >
                  <i className="bi bi-trash3 me-1"></i> Xóa lịch sử
                </button>
              </div>
              <div className="chat-container" ref={chatContainerRef}>
                {comments.map(comment => (
                  <div key={comment.comment_id} className={`chat-message-wrapper ${comment.author_user_id === user.id ? 'outgoing' : 'incoming'}`}>
                    <div className="chat-message">
                      <div className="chat-avatar">
                        {comment.avatar_url ? (
                          <img src={comment.avatar_url} alt={comment.author_name} className="chat-avatar-img" />
                        ) : (
                          <span className="chat-avatar-default">
                            {comment.author_name ? comment.author_name.charAt(0) : '?'}
                          </span>
                        )}
                      </div>
                      {/* --- THAY ĐỔI LOGIC HIỂN THỊ BONG BÓNG CHAT --- */}
                      <div className={`message-bubble ${!comment.comment_text && comment.attachments?.length > 0 ? 'image-only' : ''}`}>
                        <div className="message-author">{comment.author_name}</div>
                        
                        {comment.attachments && comment.attachments.length > 0 && (
                          <div className="message-attachments">
                            {comment.attachments.map((url, index) => (
                              <div key={index} className="attachment-item" onClick={() => setLightboxImage(`http://localhost:5001${url}`)}>
                                <img 
                                  src={`http://localhost:5001${url}`} 
                                  alt={`Attachment ${index + 1}`} 
                                  className="attachment-image"
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {comment.comment_text && <p className="message-text">{comment.comment_text}</p>}
                        <div className="message-time">{new Date(comment.created_at).toLocaleString()}</div>
                      </div>
                      {(user.id === comment.author_user_id || user.role === 'Admin') && (
                        <button className="delete-comment-btn" title="Xóa tin nhắn" onClick={() => handleDeleteComment(comment.comment_id)}>
                          <i className="bi bi-trash3-fill"></i>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {comments.length === 0 && (
                    <div className="text-center text-muted mt-5">
                        <i className="bi bi-chat-dots fs-2"></i>
                        <p>Chưa có trao đổi nào.</p>
                        <p>Hãy là người đầu tiên gửi tin nhắn!</p>
                    </div>
                )}
              </div>
              <div className="chat-form-container">
                {selectedFiles.length > 0 && (
                  <div className="preview-container">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="preview-item">
                        <img src={URL.createObjectURL(file)} alt="Preview" className="preview-image" />
                        <button onClick={() => handleRemovePreview(file)} className="preview-remove-btn">
                          <i className="bi bi-x"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <form onSubmit={handleCommentSubmit} className="d-flex gap-2 align-items-center">
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple accept="image/*" style={{ display: 'none' }} />
                  <button type="button" className="btn btn-light" onClick={() => fileInputRef.current.click()} title="Đính kèm ảnh">
                    <i className="bi bi-images fs-5"></i>
                  </button>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleCommentSubmit(e); } }}
                    className="form-control"
                    rows="1"
                    placeholder="Nhập tin nhắn..."
                  ></textarea>
                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-send-fill"></i>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetailPage;
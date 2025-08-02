const db = require('../config/db');

const Comment = {
  // Lấy bình luận của ticket, có lọc theo lịch sử xóa của người dùng
  getByTicketId: async (ticketId, currentUserId) => {
    const sql = `
      SELECT 
        c.comment_id,
        c.ticket_id,
        c.comment_text,
        c.attachments,
        c.created_at,
        u.user_id as author_user_id,
        u.full_name as author_name,
        u.avatar_url
      FROM ticket_comments c
      JOIN users u ON c.user_id = u.user_id
      LEFT JOIN chat_history_deletions d ON c.ticket_id = d.ticket_id AND d.user_id = ?
      WHERE c.ticket_id = ?
        AND (d.deleted_until IS NULL OR c.created_at >= d.deleted_until)
      ORDER BY c.created_at ASC
    `;
    const [rows] = await db.query(sql, [currentUserId, ticketId]);
    // Bỏ đoạn parse thủ công vì driver đã tự động xử lý cột JSON
    return rows;
  },

  // Tạo một bình luận mới
  create: async (newComment) => {
    const { ticket_id, user_id, comment_text, attachments } = newComment;
    const sql = 'INSERT INTO ticket_comments (ticket_id, user_id, comment_text, attachments) VALUES (?, ?, ?, ?)';
    const [result] = await db.query(sql, [ticket_id, user_id, comment_text, attachments ? JSON.stringify(attachments) : null]);
    return result.insertId;
  },

  // Xóa một bình luận
  delete: async (commentId) => {
    const sql = 'DELETE FROM ticket_comments WHERE comment_id = ?';
    await db.query(sql, [commentId]);
  },

  // Xóa tất cả bình luận của một ticket
  deleteByTicketId: async (ticketId) => {
    const sql = 'DELETE FROM ticket_comments WHERE ticket_id = ?';
    await db.query(sql, [ticketId]);
  },

  // Lấy một bình luận bằng ID của nó
  getById: async (commentId) => {
    const sql = `
      SELECT 
        c.comment_id,
        c.ticket_id,
        c.comment_text,
        c.attachments,
        c.created_at,
        u.user_id as author_user_id,
        u.full_name as author_name,
        u.avatar_url
      FROM ticket_comments c
      JOIN users u ON c.user_id = u.user_id
      WHERE c.comment_id = ?
    `;
    const [rows] = await db.query(sql, [commentId]);
    // Bỏ đoạn parse thủ công vì driver đã tự động xử lý cột JSON
    return rows[0];
  },
};

module.exports = Comment;
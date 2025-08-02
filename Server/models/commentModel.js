const db = require('../config/db');

const Comment = {
  // Lấy tất cả bình luận của một ticket
  getByTicketId: async (ticketId) => {
    const sql = `
      SELECT 
        c.comment_id,
        c.comment_text,
        c.created_at,
        u.full_name as author_name,
        u.avatar_url
      FROM ticket_comments c
      JOIN users u ON c.user_id = u.user_id
      WHERE c.ticket_id = ?
      ORDER BY c.created_at ASC
    `;
    const [rows] = await db.query(sql, [ticketId]);
    return rows;
  },

  // Tạo một bình luận mới
  create: async (newComment) => {
    const { ticket_id, user_id, comment_text } = newComment;
    const sql = 'INSERT INTO ticket_comments (ticket_id, user_id, comment_text) VALUES (?, ?, ?)';
    const [result] = await db.query(sql, [ticket_id, user_id, comment_text]);
    return result.insertId;
  },

  // Lấy một bình luận bằng ID của nó
  getById: async (commentId) => {
    const sql = `
      SELECT 
        c.comment_id,
        c.comment_text,
        c.created_at,
        u.full_name as author_name,
        u.avatar_url
      FROM ticket_comments c
      JOIN users u ON c.user_id = u.user_id
      WHERE c.comment_id = ?
    `;
    const [rows] = await db.query(sql, [commentId]);
    return rows[0];
  }
};

module.exports = Comment;
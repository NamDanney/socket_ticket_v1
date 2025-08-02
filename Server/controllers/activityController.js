const db = require('../config/db');

exports.getRecentActivities = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 7; // Mặc định 7 item mỗi trang
    const offset = (page - 1) * limit;

    const activityQuery = `
      (SELECT 'TICKET_CREATED' as type, t.subject as primary_content, u.full_name as actor_name, t.created_at as timestamp, t.ticket_id as target_id FROM tickets t JOIN customers c ON t.customer_id = c.customer_id JOIN users u ON c.user_id = u.user_id)
      UNION ALL
      (SELECT 'USER_REGISTERED' as type, u.username as primary_content, u.full_name as actor_name, u.created_at as timestamp, u.user_id as target_id FROM users u)
      UNION ALL
      (SELECT 'COMMENT_ADDED' as type, t.subject as primary_content, u.full_name as actor_name, tc.created_at as timestamp, tc.ticket_id as target_id FROM ticket_comments tc JOIN users u ON tc.user_id = u.user_id JOIN tickets t ON tc.ticket_id = t.ticket_id)
      ORDER BY timestamp DESC
      LIMIT ?
      OFFSET ?
    `;

    const countQuery = `
      SELECT SUM(count) as total FROM (
        (SELECT COUNT(*) as count FROM tickets)
        UNION ALL
        (SELECT COUNT(*) as count FROM users)
        UNION ALL
        (SELECT COUNT(*) as count FROM ticket_comments)
      ) as counts;
    `;

    const [activities] = await db.query(activityQuery, [limit, offset]);
    const [[{ total }]] = await db.query(countQuery);

    res.json({
      activities,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    console.error('Lỗi khi lấy hoạt động gần đây:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};
const db = require('../config/db');

class Ticket {
  // Lấy tất cả tickets với logic lọc
  static async getAll(user) {
    const { role, id: userId } = user;
    let sql = `
      SELECT 
        t.ticket_id, t.ticket_number, t.subject, t.priority, t.created_at,
        ts.status_name, ts.color_code,
        c.full_name as customer_name,
        tech_user.full_name as technician_name,
        tech_user.email as technician_email
      FROM tickets t
      LEFT JOIN ticket_statuses ts ON t.status_id = ts.status_id
      LEFT JOIN customers cust ON t.customer_id = cust.customer_id
      LEFT JOIN users c ON cust.user_id = c.user_id
      LEFT JOIN technicians tech ON t.assigned_technician_id = tech.technician_id
      LEFT JOIN users tech_user ON tech.user_id = tech_user.user_id
    `;
    const params = [];

    if (role === 'Customer') {
      sql += ' WHERE c.user_id = ?';
      params.push(userId);
    } else if (role === 'Technician') {
      sql += ' WHERE tech.user_id = ?';
      params.push(userId);
    }
    
    sql += ' ORDER BY t.created_at DESC';

    const [rows] = await db.query(sql, params);
    return rows;
  }

  // Lấy một ticket bằng ID
  static async getById(ticketId) {
    const sql = `
      SELECT 
        t.*, 
        c.category_name,
        ts.status_name,
        ts.color_code,
        cust_user.full_name as customer_name,
        cust_user.email as customer_email,
        cust_user.user_id as customer_user_id,
        tech_user.full_name as technician_name,
        tech_info.user_id as technician_user_id,
        sla.response_due,
        sla.resolution_due,
        sla.is_response_breached,
        sla.is_resolution_breached,
        sla.first_response_at,
        sla.resolved_at
      FROM tickets t
      JOIN categories c ON t.category_id = c.category_id
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      JOIN customers cust_info ON t.customer_id = cust_info.customer_id
      JOIN users cust_user ON cust_info.user_id = cust_user.user_id
      LEFT JOIN technicians tech_info ON t.assigned_technician_id = tech_info.technician_id
      LEFT JOIN users tech_user ON tech_info.user_id = tech_user.user_id
      LEFT JOIN ticket_sla sla ON t.ticket_id = sla.ticket_id
      WHERE t.ticket_id = ?
    `;
    const [rows] = await db.query(sql, [ticketId]);
    return rows[0];
  }

  // Tạo một ticket mới
  static async create(newTicket) {
    const { ticket_number, customer_id, category_id, priority, subject, description, status_id } = newTicket;
    const sql = `
      INSERT INTO tickets 
        (ticket_number, customer_id, category_id, priority, subject, description, status_id) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(sql, [ticket_number, customer_id, category_id, priority, subject, description, status_id]);
    return result.insertId;
  }

  // Cập nhật trạng thái của một ticket
  static async updateStatus(ticketId, statusId) {
    const sql = 'UPDATE tickets SET status_id = ? WHERE ticket_id = ?';
    const [result] = await db.query(sql, [statusId, ticketId]);
    return result.affectedRows;
  }

  // Lấy thông tin của một ticket để hiển thị trên dashboard
  static async getDashboardDetailsById(ticketId) {
    const sql = `
      SELECT 
        t.ticket_id, 
        t.ticket_number, 
        t.subject, 
        t.priority, 
        ts.status_name,
        ts.color_code,
        t.created_at
      FROM tickets t
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      WHERE t.ticket_id = ?
    `;
    const [rows] = await db.query(sql, [ticketId]);
    return rows[0];
  }
};

module.exports = Ticket;
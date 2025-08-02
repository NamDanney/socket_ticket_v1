const db = require('../config/db');

const SlaPolicy = {
  getAll: async () => {
    const [rows] = await db.query('SELECT * FROM sla_policies ORDER BY customer_type, priority');
    return rows;
  },

  getById: async (id) => {
    const [rows] = await db.query('SELECT * FROM sla_policies WHERE sla_id = ?', [id]);
    return rows[0];
  },

  create: async (policy) => {
    const { policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active } = policy;
    const sql = 'INSERT INTO sla_policies (policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active) VALUES (?, ?, ?, ?, ?, ?)';
    const [result] = await db.query(sql, [policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active]);
    return result.insertId;
  },

  update: async (id, policy) => {
    const { policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active } = policy;
    const sql = 'UPDATE sla_policies SET policy_name = ?, customer_type = ?, priority = ?, response_time_hours = ?, resolution_time_hours = ?, is_active = ? WHERE sla_id = ?';
    const [result] = await db.query(sql, [policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active, id]);
    return result.affectedRows;
  },

  delete: async (id) => {
    const [rows] = await db.query('SELECT COUNT(*) as count FROM ticket_sla WHERE sla_id = ?', [id]);
    if (rows[0].count > 0) {
      throw new Error('Không thể xóa chính sách SLA đang được sử dụng bởi một ticket.');
    }
    const [result] = await db.query('DELETE FROM sla_policies WHERE sla_id = ?', [id]);
    return result.affectedRows;
  },

  findMatch: async (customerType, priority) => {
    const sql = 'SELECT * FROM sla_policies WHERE customer_type = ? AND priority = ? AND is_active = TRUE LIMIT 1';
    const [rows] = await db.query(sql, [customerType, priority]);
    return rows[0];
  }
};

module.exports = SlaPolicy;
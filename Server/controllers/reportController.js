const db = require('../config/db');

// Thống kê số lượng ticket theo trạng thái
exports.ticketCountByStatus = async (req, res) => {
  try {
    const sql = `
      SELECT ts.status_name, COUNT(*) as count
      FROM tickets t
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      GROUP BY t.status_id
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Lỗi thống kê:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.getTicketStatusReport = async (req, res) => {
  try {
    const { range } = req.query;
    let startStr, endStr;
    const end = new Date();
    const start = new Date();

    if (range === '7d') start.setDate(end.getDate() - 6);
    else if (range === '30d') start.setDate(end.getDate() - 29);
    else if (range === '90d') start.setDate(end.getDate() - 89);
    else if (range === '1y') start.setFullYear(end.getFullYear() - 1);
    else start.setDate(end.getDate() - 29); // Mặc định 30 ngày

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    startStr = start.toISOString().slice(0, 19).replace('T', ' ');
    endStr = end.toISOString().slice(0, 19).replace('T', ' ');

    const sql = `
      SELECT ts.status_name, ts.color_code, COUNT(*) AS count
      FROM tickets t
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      WHERE t.created_at BETWEEN ? AND ?
      GROUP BY ts.status_name, ts.color_code
    `;
    const [rows] = await db.query(sql, [startStr, endStr]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.getKpiSummary = async (req, res) => {
  try {
    const { range } = req.query;
    let days;
    if (range === '7d') days = 7;
    else if (range === '30d') days = 30;
    else if (range === '90d') days = 90;
    else days = 365; // 1y

    const endCurrent = new Date();
    const startCurrent = new Date();
    startCurrent.setDate(endCurrent.getDate() - (days - 1));
    
    const endPrevious = new Date(startCurrent);
    endPrevious.setDate(endPrevious.getDate() - 1);
    const startPrevious = new Date(endPrevious);
    startPrevious.setDate(startPrevious.getDate() - (days - 1));

    const query = `
      SELECT 
        (SELECT COUNT(*) FROM tickets WHERE created_at BETWEEN ? AND ?) as current,
        (SELECT COUNT(*) FROM tickets WHERE created_at BETWEEN ? AND ?) as previous
    `;

    const completedQuery = `
      SELECT 
        (SELECT COUNT(*) FROM tickets WHERE status_id IN (SELECT status_id FROM ticket_statuses WHERE status_name IN ('Hoàn thành', 'Đã giải quyết')) AND created_at BETWEEN ? AND ?) as current,
        (SELECT COUNT(*) FROM tickets WHERE status_id IN (SELECT status_id FROM ticket_statuses WHERE status_name IN ('Hoàn thành', 'Đã giải quyết')) AND created_at BETWEEN ? AND ?) as previous
    `;

    const [totalTickets] = await db.query(query, [startCurrent, endCurrent, startPrevious, endPrevious]);
    const [completedTickets] = await db.query(completedQuery, [startCurrent, endCurrent, startPrevious, endPrevious]);
    const [technicians] = await db.query("SELECT COUNT(*) as current FROM technicians");
    const [customers] = await db.query("SELECT COUNT(*) as current FROM customers");

    const calcTrend = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    res.json({
      totalTickets: {
        value: totalTickets[0].current,
        trend: calcTrend(totalTickets[0].current, totalTickets[0].previous)
      },
      completionRate: {
        value: totalTickets[0].current > 0 ? (completedTickets[0].current / totalTickets[0].current) * 100 : 0,
        trend: calcTrend(
          totalTickets[0].current > 0 ? (completedTickets[0].current / totalTickets[0].current) : 0,
          totalTickets[0].previous > 0 ? (completedTickets[0].previous / totalTickets[0].previous) : 0
        )
      },
      totalTechnicians: { value: technicians[0].current, trend: 0 }, // Trend cho KTV và khách hàng có thể phức tạp hơn, tạm để 0
      totalCustomers: { value: customers[0].current, trend: 0 }
    });

  } catch (error) {
    console.error("Error in getKpiSummary:", error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.getTicketTrend = async (req, res) => {
  try {
    const { range } = req.query;
    let start, end, days;

    if (range === '7d') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 6);
      days = 7;
    } else if (range === '30d') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 29);
      days = 30;
    } else if (range === '90d') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 89);
      days = 90;
    } else if (range === '1y') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 364);
      days = 365;
    } else {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 29);
      days = 30;
    }

    const startStr = start.toISOString().slice(0, 10) + ' 00:00:00';
    const endStr = end.toISOString().slice(0, 10) + ' 23:59:59';

    // Tạo mảng ngày
    const dates = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d.toISOString().slice(0, 10));
    }

    // Truy vấn số lượng ticket theo ngày và trạng thái
    const sql = `
      SELECT 
        DATE(t.created_at) as date,
        ts.status_name,
        COUNT(*) as count
      FROM tickets t
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      WHERE t.created_at BETWEEN ? AND ?
      GROUP BY DATE(t.created_at), ts.status_name
      ORDER BY DATE(t.created_at), ts.status_name
    `;
    const [rows] = await db.query(sql, [startStr, endStr]);

    // Chuẩn hóa dữ liệu cho frontend
    const trendData = {};
    dates.forEach(date => {
      trendData[date] = {};
    });
    rows.forEach(row => {
      // SỬA LỖI: Chuyển đổi đối tượng Date từ DB thành chuỗi 'YYYY-MM-DD'
      // để khớp với key trong object trendData.
      const dateKey = new Date(row.date).toISOString().slice(0, 10);
      if (trendData[dateKey]) {
        trendData[dateKey][row.status_name] = row.count;
      }
    });

    // Trả về dạng [{date, status_name, count}]
    const result = [];
    dates.forEach(date => {
      Object.keys(trendData[date]).forEach(status => {
        result.push({ date, status_name: status, count: trendData[date][status] });
      });
    });

    res.json(result);
  } catch (error) {
    console.error('Lỗi getTicketTrend:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Thêm hàm mới này vào cuối file
exports.getTicketStatusDistribution = async (req, res) => {
  try {
    const sql = `
      SELECT 
        ts.status_name as name, 
        COUNT(t.ticket_id) as value,
        ts.color_code
      FROM ticket_statuses ts
      LEFT JOIN tickets t ON ts.status_id = t.status_id
      GROUP BY ts.status_id, ts.status_name, ts.color_code
      ORDER BY ts.status_id;
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error("Lỗi khi lấy phân phối trạng thái ticket:", error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Thêm hàm mới này vào cuối file
exports.getTicketCountByCategory = async (req, res) => {
  try {
    const sql = `
      SELECT c.category_name as name, COUNT(t.ticket_id) as value
      FROM categories c
      LEFT JOIN tickets t ON c.category_id = t.category_id
      GROUP BY c.category_id, c.category_name
      HAVING COUNT(t.ticket_id) > 0
      ORDER BY value DESC;
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error("Lỗi khi lấy số lượng ticket theo danh mục:", error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};
const db = require('../config/db');

const checkSlaBreaches = async () => {
  console.log('Running SLA breach check...');
  try {
    const now = new Date();

    // Tìm và cập nhật các ticket vi phạm thời gian phản hồi
    await db.query(`
      UPDATE ticket_sla
      SET is_response_breached = TRUE
      WHERE response_due < ? AND is_response_breached = FALSE AND first_response_at IS NULL;
    `, [now]);

    // Tìm và cập nhật các ticket vi phạm thời gian giải quyết
    await db.query(`
      UPDATE ticket_sla
      SET is_resolution_breached = TRUE
      WHERE resolution_due < ? AND is_resolution_breached = FALSE AND resolved_at IS NULL;
    `, [now]);

  } catch (error) {
    console.error('Error during SLA breach check:', error);
  }
};

const startSlaChecker = () => {
  // Chạy mỗi 5 phút
  setInterval(checkSlaBreaches, 5 * 60 * 1000); 
  console.log('SLA Checker service started. Will run every 5 minutes.');
};

module.exports = { startSlaChecker };
const WebsocketSession = require('../models/websocketSessionModel');

exports.getAllSessions = async (req, res) => {
  try {
    const sessions = await WebsocketSession.getAllActive();
    res.json(sessions);
  } catch (error) {
    console.error('[WebsocketSession] Lỗi getAllSessions:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

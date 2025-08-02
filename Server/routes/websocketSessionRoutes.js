const express = require('express');
const router = express.Router();
const websocketSessionController = require('../controllers/websocketSessionController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Lấy tất cả phiên đang hoạt động
router.get('/', authMiddleware, checkRole(['Admin']), websocketSessionController.getAllSessions);

module.exports = router;
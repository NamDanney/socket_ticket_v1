const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Lấy các hoạt động gần đây (chỉ Admin)
router.get('/', authMiddleware, checkRole(['Admin']), activityController.getRecentActivities);

module.exports = router;
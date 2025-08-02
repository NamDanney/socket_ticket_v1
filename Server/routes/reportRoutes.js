const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Chỉ Admin và Manager mới xem báo cáo
router.get('/ticket-status', authMiddleware, reportController.getTicketStatusReport);
router.get('/ticket-trend', authMiddleware, checkRole(['Admin']), reportController.getTicketTrend);
router.get('/kpi-summary', authMiddleware, reportController.getKpiSummary); 
router.get('/ticket-status-distribution', authMiddleware, checkRole(['Admin']), reportController.getTicketStatusDistribution);
router.get('/ticket-count-by-category', authMiddleware, checkRole(['Admin']), reportController.getTicketCountByCategory);

module.exports = router;
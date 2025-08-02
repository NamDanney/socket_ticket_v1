const express = require('express');
const router = express.Router();
const slaController = require('../controllers/slaController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Tất cả các route này chỉ dành cho Admin
router.use(authMiddleware, checkRole(['Admin']));

router.get('/', slaController.getAllPolicies);
router.post('/', slaController.createPolicy);
router.put('/:id', slaController.updatePolicy);
router.delete('/:id', slaController.deletePolicy);

module.exports = router;
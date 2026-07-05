const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticateToken, adminOnly } = require('../middleware/auth');

router.get('/admin', authenticateToken, adminOnly, dashboardController.getAdminStats);
router.get('/customer', authenticateToken, dashboardController.getCustomerStats);
router.get('/notifications', authenticateToken, dashboardController.getNotifications);
router.put('/notifications/:id/read', authenticateToken, dashboardController.markNotificationRead);

module.exports = router;

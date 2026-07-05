const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/estimate', authenticateToken, orderController.calculateEstimate);
router.post('/', authenticateToken, upload.single('artwork'), orderController.createOrder);
router.get('/customer', authenticateToken, orderController.getCustomerOrders);
router.get('/', authenticateToken, adminOnly, orderController.getAllOrders);
router.get('/:id', authenticateToken, orderController.getOrderDetails);
router.put('/:id/status', authenticateToken, adminOnly, orderController.updateOrderStatus);

module.exports = router;

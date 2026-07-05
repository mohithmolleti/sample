const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, adminOnly } = require('../middleware/auth');

router.get('/customers', authenticateToken, adminOnly, userController.getAllCustomers);
router.get('/customers/:id', authenticateToken, adminOnly, userController.getCustomerDetails);

module.exports = router;

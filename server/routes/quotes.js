const express = require('express');
const router = express.Router();
const quoteController = require('../controllers/quoteController');
const { authenticateToken, adminOnly } = require('../middleware/auth');

router.post('/', authenticateToken, quoteController.createQuoteRequest);
router.get('/customer', authenticateToken, quoteController.getCustomerQuotes);
router.get('/', authenticateToken, adminOnly, quoteController.getAllQuotes);
router.put('/:id', authenticateToken, adminOnly, quoteController.updateQuote);

module.exports = router;

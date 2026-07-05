const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken, adminOnly } = require('../middleware/auth');

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', authenticateToken, adminOnly, productController.createProduct);
router.put('/:id', authenticateToken, adminOnly, productController.updateProduct);
router.delete('/:id', authenticateToken, adminOnly, productController.deleteProduct);

module.exports = router;

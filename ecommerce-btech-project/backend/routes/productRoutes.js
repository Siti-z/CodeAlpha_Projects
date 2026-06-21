const express = require('express');
const router = express.Router();
// ADD updateProduct to your imports here:
const { getProducts, getProductById, createProduct, deleteProduct, updateProduct } = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', getProducts);
router.get('/:id', getProductById);

router.post('/', protect, admin, createProduct); 
router.delete('/:id', protect, admin, deleteProduct);
// NEW: Add the PUT route for updating
router.put('/:id', protect, admin, updateProduct);

module.exports = router;
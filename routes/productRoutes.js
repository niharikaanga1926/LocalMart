const router = require('express').Router();
const { getProducts, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { upload } = require('../utils/cloudinary');

router.get('/', getProducts);
router.post('/', protect, authorizeRoles('vendor'), upload.array('images', 5), createProduct);
router.put('/:id', protect, authorizeRoles('vendor'), upload.array('images', 5), updateProduct);
router.delete('/:id', protect, authorizeRoles('vendor'), deleteProduct);

module.exports = router;
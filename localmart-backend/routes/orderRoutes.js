const router = require('express').Router();
const { placeOrder, getMyOrders, getVendorOrders, updateOrderStatus } = require('../controllers/orderController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
router.post('/', protect, authorizeRoles('buyer'), placeOrder);
router.get('/my', protect, authorizeRoles('buyer'), getMyOrders);
router.get('/vendor', protect, authorizeRoles('vendor'), getVendorOrders);
router.patch('/:id/status', protect, authorizeRoles('vendor'), updateOrderStatus);
module.exports = router;
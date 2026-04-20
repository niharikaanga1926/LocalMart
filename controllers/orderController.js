const Order = require('../models/Order');
const Cart = require('../models/Cart');
const { getIO } = require('../sockets/socket');

// POST /api/orders — Buyer places order (after payment)
exports.placeOrder = async (req, res) => {
  try {
    const { vendorId, deliveryAddress, paymentId, razorpayOrderId, notes } = req.body;
    const cart = await Cart.findOne({ buyer: req.user._id }).populate('items.product');
    if (!cart?.items.length) return res.status(400).json({ message: 'Cart is empty' });

    const items = cart.items.map(i => ({
      product: i.product._id, name: i.product.name,
      price: i.price, quantity: i.quantity,
      image: i.product.images[0] || ''
    }));

    const order = await Order.create({
      buyer: req.user._id, vendor: vendorId, items,
      totalAmount: cart.totalAmount, deliveryAddress,
      paymentId, razorpayOrderId, notes,
      paymentStatus: paymentId ? 'paid' : 'pending',
      statusHistory: [{ status: 'pending' }]
    });

    await Cart.findOneAndDelete({ buyer: req.user._id });

    // Notify vendor via Socket.io
    getIO().to(`vendor_${vendorId}`).emit('new_order', { orderId: order._id, totalAmount: order.totalAmount });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/orders/my — Buyer order history
exports.getMyOrders = async (req, res) => {
  const orders = await Order.find({ buyer: req.user._id })
    .populate('vendor', 'name storeName')
    .sort({ createdAt: -1 });
  res.json(orders);
};

// GET /api/orders/vendor — Vendor's incoming orders
exports.getVendorOrders = async (req, res) => {
  const orders = await Order.find({ vendor: req.user._id })
    .populate('buyer', 'name phone address')
    .sort({ createdAt: -1 });
  res.json(orders);
};

// PATCH /api/orders/:id/status — Vendor updates status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.vendor.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    order.status = status;
    order.statusHistory.push({ status });
    await order.save();

    // Notify buyer in real-time
    getIO().to(`buyer_${order.buyer}`).emit('order_status_update', { orderId: order._id, status });

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
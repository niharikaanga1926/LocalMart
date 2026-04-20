const Product = require('../models/Product');
const User = require('../models/User');

// GET /api/products — Browse with filters + geospatial
exports.getProducts = async (req, res) => {
  try {
    const { category, lat, lng, maxDistance = 10000, page = 1, limit = 20, search } = req.query;
    let query = { isAvailable: true };
    if (category) query.category = category;
    if (search) query.$text = { $search: search };

    if (lat && lng) {
      // Find vendors near buyer, then get their products
      const nearbyVendors = await User.find({
        role: 'vendor',
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            $maxDistance: parseInt(maxDistance)
          }
        }
      }).select('_id');
      query.vendor = { $in: nearbyVendors.map(v => v._id) };
    }

    const products = await Product.find(query)
      .populate('vendor', 'name storeName address phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Product.countDocuments(query);
    res.json({ products, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/products — Vendor creates product
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, unit, tags } = req.body;
    const images = req.files ? req.files.map(f => f.path) : [];

    const product = await Product.create({
      vendor: req.user._id, name, description,
      price: parseFloat(price), category, stock: parseInt(stock),
      unit, tags: tags ? tags.split(',') : [], images
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/products/:id — Vendor updates product
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.vendor.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    Object.assign(product, req.body);
    if (req.files?.length) product.images = req.files.map(f => f.path);
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.vendor.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
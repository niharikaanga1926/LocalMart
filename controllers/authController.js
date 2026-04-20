const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// REGISTER
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, storeName, phone, address, lat, lng } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const userData = {
      name,
      email,
      password,
      role: role || 'buyer',
      phone: phone || '',
      address: address || '',
    };

    // Only set location for vendors, and only if coordinates are provided
    if (role === 'vendor') {
      userData.storeName = storeName || '';
      const latitude = lat ? parseFloat(lat) : null;
      const longitude = lng ? parseFloat(lng) : null;
      if (latitude !== null && longitude !== null) {
        userData.location = {
          type: 'Point',
          coordinates: [longitude, latitude]
        };
      }
      // If no location provided, just don't set it — sparse index handles this
    }

    const user = await User.create(userData);
    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeName: user.storeName || '',
      }
    });

  } catch (err) {
    console.error('REGISTER ERROR:', err);
    return res.status(500).json({ message: err.message });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id, user.role);

    return res.json({
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeName: user.storeName || '',
      }
    });

  } catch (err) {
    console.error('LOGIN ERROR:', err);
    return res.status(500).json({ message: err.message });
  }
};

// GET CURRENT USER
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

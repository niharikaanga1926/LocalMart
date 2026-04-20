const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ✅ Verify JWT token
exports.protect = async (req, res, next) => {
  let token;

  // Check for Bearer token
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // If no token
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from DB
    req.user = await User.findById(decoded.id).select('-password');

    // If user not found
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    next(); // ✅ move to next middleware

  } catch (error) {
    return res.status(401).json({ message: 'Token invalid or expired' });
  }
};


// ✅ Role-based authorization
exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {

    // Check if user exists
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Check role
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role '${req.user.role}' is not authorized`
      });
    }

    next(); // ✅ allowed
  };
};
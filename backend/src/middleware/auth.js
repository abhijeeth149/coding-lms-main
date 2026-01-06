const jwt = require('jsonwebtoken');

/**
 * Auth middleware
 * Usage:
 *   auth()            → any logged-in user
 *   auth('admin')     → admin only
 *   auth('student')   → student only
 */
const auth = (requiredRole) => (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.header('Authorization');
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.replace('Bearer ', '')
      : null;

    if (!token) {
      return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to request
    // decoded = { id, role, email, iat, exp }
    req.user = decoded;

    // Role enforcement (if required)
    if (requiredRole && req.user.role !== requiredRole) {
      return res
        .status(403)
        .json({ msg: 'Forbidden: insufficient role' });
    }

    next();
  } catch (err) {
    console.error('Auth middleware error:', err.message);
    return res.status(401).json({ msg: 'Token is not valid' });
  }
};

module.exports = auth;
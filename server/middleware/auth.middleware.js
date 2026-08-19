const { verifyToken } = require('../utils/jwt');

/**
 * Middleware to authenticate requests using JWT
 * Returns 401 if token is missing, invalid, or expired
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query && req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Access token is missing or not provided',
    });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded; // Contains { userId, role, email, name, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: err.name === 'TokenExpiredError' ? 'Token has expired' : 'Invalid token',
      details: err.message,
    });
  }
};

/**
 * Middleware to enforce Role-Based Access Control (RBAC)
 * Returns 403 if authenticated user does not possess required role
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User authentication required',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: `Role '${req.user.role}' is not authorized to access this resource`,
        requiredRoles: roles,
        userRole: req.user.role,
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  authorizeRoles,
};

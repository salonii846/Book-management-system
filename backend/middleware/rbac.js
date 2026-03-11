/**
 * Role-Based Access Control (RBAC) Middleware
 * Checks if user has required role
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Check if user exists (should be set by auth middleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    // Check if user's role is in allowed roles
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role(s): ${allowedRoles.join(', ')}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
};

/**
 * Permissions object defining role capabilities
 * Maps roles to their allowed operations
 */
const rolePermissions = {
  admin: {
    canCreateBook: true,
    canUpdateBook: true,
    canDeleteBook: true,
    canReadBook: true,
    canManageUsers: true,
    canViewAllBooks: true,
  },
  user: {
    canCreateBook: false,
    canUpdateBook: false,
    canDeleteBook: false,
    canReadBook: true,
    canManageUsers: false,
    canViewAllBooks: true,
  },
};

/**
 * Helper function to check if user has specific permission
 */
const hasPermission = (userRole, permission) => {
  return rolePermissions[userRole]?.[permission] || false;
};

module.exports = {
  authorize,
  rolePermissions,
  hasPermission,
};

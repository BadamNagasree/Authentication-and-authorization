const userService = require('../services/auth.service');

/**
 * Get all registered users (Manager & Admin only)
 * GET /api/users
 */
const getUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to fetch users',
    });
  }
};

/**
 * Update user role (Admin only)
 * PUT /api/users/:id/role
 */
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Role parameter is required',
      });
    }

    const validRoles = ['user', 'manager', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: `Invalid role '${role}'. Must be one of: ${validRoles.join(', ')}`,
      });
    }

    // Prevent admin from demoting themselves if they are the target
    if (id === req.user.userId && role !== 'admin') {
      return res.status(400).json({
        success: false,
        error: 'Action Denied',
        message: 'You cannot demote your own admin account role',
      });
    }

    const updatedUser = await userService.updateUserRole(id, role);

    return res.status(200).json({
      success: true,
      message: `User role updated to '${role}'`,
      user: updatedUser,
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    const status = error.message.includes('not found') ? 404 : 500;
    return res.status(status).json({
      success: false,
      error: status === 404 ? 'Not Found' : 'Server Error',
      message: error.message || 'Failed to update user role',
    });
  }
};

/**
 * Delete a user (Admin only)
 * DELETE /api/users/:id
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (id === req.user.userId) {
      return res.status(400).json({
        success: false,
        error: 'Action Denied',
        message: 'You cannot delete your own admin account',
      });
    }

    const deletedUser = await userService.deleteUser(id);

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      user: deletedUser,
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    const status = error.message.includes('not found') ? 404 : 500;
    return res.status(status).json({
      success: false,
      error: status === 404 ? 'Not Found' : 'Server Error',
      message: error.message || 'Failed to delete user',
    });
  }
};

module.exports = {
  getUsers,
  updateUserRole,
  deleteUser,
};

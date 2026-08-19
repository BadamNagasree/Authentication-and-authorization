const userService = require('../services/auth.service');

/**
 * Get current authenticated user profile
 * GET /api/profile
 */
const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await userService.findUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'User profile not found',
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to retrieve profile',
    });
  }
};

/**
 * Update current authenticated user profile
 * PUT /api/profile
 */
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, email } = req.body;

    if (!name && !email) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'At least one field (name or email) is required to update',
      });
    }

    if (email) {
      const existing = await userService.findUserByEmail(email);
      if (existing && existing.id !== userId) {
        return res.status(409).json({
          success: false,
          error: 'Conflict',
          message: 'Email address is already in use by another account',
        });
      }
    }

    const updatedUser = await userService.updateUserProfile(userId, { name, email });

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to update profile',
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};

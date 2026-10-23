import User from '../models/User.js';

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (req.body.name) user.name = req.body.name;
    if (req.body.phone !== undefined) user.phone = req.body.phone;

    if (req.body.password) {
      user.password = req.body.password;
    }

    if (req.body.profile) {
      if (req.body.profile.skills) {
        user.profile.skills = req.body.profile.skills;
      }
      if (req.body.profile.resumeAttached !== undefined) {
        user.profile.resumeAttached = req.body.profile.resumeAttached;
      }
      if (req.body.profile.resumeUrl !== undefined) {
        user.profile.resumeUrl = req.body.profile.resumeUrl;
      }
      if (req.body.profile.bio !== undefined) {
        user.profile.bio = req.body.profile.bio;
      }
    } else if (req.body.skills) {
      // Convenience top-level field support
      user.profile.skills = req.body.skills;
    }

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

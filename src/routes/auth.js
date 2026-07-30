import { auth as authMiddleware, loginLimiter, sensitiveRouteLimit } from '../middleware/auth.js';
import { checkPasswordHistory, checkPasswordExpiry, checkPasswordHistoryForReset } from '../middleware/security.js';
import { logActivity } from '../utils/logger.js';

// Change password
router.post('/change-password', authMiddleware.required, sensitiveRouteLimit, checkPasswordHistory, checkPasswordExpiry, async (req, res, next) => {
  try {
    const data = z.object({
      currentPassword: z.string().min(1, 'Current password is required'),
      newPassword: z.string().min(1, 'New password is required').refine((pass) => {
        const { isValid, errors } = validatePassword(pass);
        if (!isValid) {
          throw new Error(errors.join(', '));
        }
        return true;
      })
    }).parse(req.body);

    const { currentPassword, newPassword } = data;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isValidPassword = await user.comparePassword(currentPassword);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Check if new password is same as current
    if (await user.comparePassword(newPassword)) {
      return res.status(400).json({ 
        message: 'New password must be different from current password'
      });
    }

    // Set new password
    user.password = newPassword; // This will trigger the pre-save hook that handles hashing
    await user.save();

    await logActivity({
      action: 'password_changed',
      status: 'success',
      details: { userId: user._id },
      req,
      user: user._id
    });

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to change password';
    await logActivity({ 
      action: 'password_changed',
      status: 'failure',
      details: { error: errorMessage },
      req,
      user: req.user?._id
    });
    res.status(400).json({ message: errorMessage });
  }
});

// Reset password
router.post('/reset-password', sensitiveRouteLimit, checkPasswordHistoryForReset, async (req, res, next) => {
  try {
    // User is attached by checkPasswordHistoryForReset middleware
    const user = req.resetUser;
    const { password } = req.body;

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    await logActivity({
      action: 'password_reset_completed',
      status: 'success',
      details: { userId: user._id },
      req
    });

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    await logActivity({
      action: 'password_reset_completed',
      status: 'failure',
      details: { error: error.message },
      req
    });
    next(error);
  }
});

// Verify and activate MFA
router.post('/mfa/verify', authMiddleware.required, async (req, res, next) => {
  try {
    const { token } = z.object({
      token: z.string().length(6, 'Token must be 6 digits').regex(/^\d{6}$/, 'Token must contain only digits')
    }).parse(req.body);

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.mfaSecret) {
      return res.status(400).json({ message: 'MFA not set up for this user' });
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 2 // Allow 1 minute window (2 * 30 seconds) for time drift
    });
    
    if (!verified) {
      await logActivity({
        action: 'mfa_verification',
        status: 'failure',
        details: { 
          reason: 'Invalid verification code',
          token: token.replace(/./g, '*') // Log masked token for debugging
        },
        req,
        user: user._id
      });
      return res.status(400).json({ 
        message: 'Invalid verification code. Please make sure you enter the current code from your authenticator app.'
      });
    }
    
    user.mfaEnabled = true;
    await user.save();

    await logActivity({
      action: 'mfa_verification',
      status: 'success',
      details: { userId: user._id },
      req,
      user: user._id
    });

    res.json({ message: 'MFA successfully verified and enabled' });
  } catch (error) {
    await logActivity({
      action: 'mfa_verification',
      status: 'failure',
      details: { error: error.message },
      req,
      user: req.user?._id
    });
    next(error);
  }
});
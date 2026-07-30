export const checkPasswordHistory = async (req, res, next) => {
  try {
    const user = req.user;
    const newPassword = req.body.password || req.body.newPassword;

    if (!newPassword) return next();

    // Use fixed history limit of 5
    const historyLimit = 5;
    const lastPasswords = user.passwordHistory || [];

    // Check against previous passwords
    for (const historyEntry of lastPasswords) {
      try {
        if (!historyEntry || !historyEntry.password) continue;
        const isMatch = await bcrypt.compare(newPassword, historyEntry.password);
        if (isMatch) {
          return res.status(400).json({
            message: `New password must be different from your last ${historyLimit} passwords`
          });
        }
      } catch (error) {
        console.error('Password comparison error:', error);
        continue;
      }
    }

    next();
  } catch (error) {
    console.error('Password history check error:', error);
    next(error);
  }
};

// Check password history for password reset
export const checkPasswordHistoryForReset = async (req, res, next) => {
  try {
    const settings = await SecuritySettings.findOne();
    if (!settings) {
      console.warn('Security settings not found, using default password history limit of 5');
      return next();
    }

    const { token, password } = req.body;
    if (!password) return next();

    // Find user by reset token
    const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    // Get password history limit from settings
    const historyLimit = settings.passwordHistoryLimit || 5;
    const lastPasswords = user.passwordHistory.slice(-historyLimit);

    // Check against previous passwords
    for (const historyEntry of lastPasswords) {
      try {
        const isMatch = await bcrypt.compare(password, historyEntry.password);
        if (isMatch) {
          return res.status(400).json({
            message: `New password must be different from your last ${historyLimit} passwords`
          });
        }
      } catch (error) {
        console.error('Password comparison error:', error);
        continue;
      }
    }

    // Attach user to request for later use
    req.resetUser = user;
    next();
  } catch (error) {
    console.error('Password history check error:', error);
    next(error);
  }
};
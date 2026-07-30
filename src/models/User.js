userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    // Validate password strength
    const { isValid, errors } = validatePassword(this.password);
    if (!isValid) {
      throw new Error(errors[0]); // Show first error for clearer feedback
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(this.password, salt);

    // Add to password history
    this.passwordHistory.push({
      password: hashedPassword,
      createdAt: new Date()
    });

    // Keep only last 5 passwords in history
    const historyLimit = 5;
    if (this.passwordHistory.length > historyLimit) {
      this.passwordHistory = this.passwordHistory.slice(-historyLimit);
    }

    this.password = hashedPassword;
    this.passwordLastChanged = new Date();
    next();
  } catch (error) {
    next(error);
  }
});
// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword, hashedPassword = this.password) {
  if (!candidatePassword || !hashedPassword) {
    console.log('Missing password for comparison:', { candidatePassword: !!candidatePassword, hashedPassword: !!hashedPassword });
    return false;
  }
  try {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  } catch (error) {
    console.error('Password comparison error:', { 
      error,
      candidatePassword: !!candidatePassword,
      hashedPassword: !!hashedPassword
    });
    return false;
  }
};
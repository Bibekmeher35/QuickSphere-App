const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const Provider = require('../models/Provider');
const { sendOtpEmail, sendResetOtpEmail } = require('../utils/emailService');

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function signToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function roleMismatchMessage(userRole, expectedRole) {
  if (!expectedRole) return null;
  if (userRole === expectedRole) return null;
  const app =
    userRole === 'provider'
      ? 'Provider app'
      : userRole === 'admin'
        ? 'Admin panel (web)'
        : 'Customer app';
  return `This account is registered as ${userRole}. Sign in using the ${app}.`;
}

async function register(req, res) {
  try {
    const { name, email, phone = '', password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'password must be at least 6 characters' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || ''),
      passwordHash,
      role: 'customer',
      emailOTP: otp,
      otpExpiry,
      isVerified: false,
    });

    // Send email without waiting
    sendOtpEmail(user.email, otp).catch(err => 
      console.error('Failed to send OTP email:', err)
    );

    return res.status(201).json({ 
      status: 'VERIFICATION_REQUIRED', 
      message: 'OTP sent to your email',
      email: user.email 
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'Email already in use' });
    }
    return res.status(500).json({ error: 'Registration failed' });
  }
}

/** Provider self-registration: creates User (role provider) + Provider profile (pending approval). */
async function registerProvider(req, res) {
  try {
    const { name, email, phone = '', password, skills, locationText } = req.body || {};

    if (!name || !email || !password || !locationText) {
      return res.status(400).json({ error: 'name, email, password, and locationText are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'password must be at least 6 characters' });
    }

    let skillList = [];
    if (Array.isArray(skills)) skillList = skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
    else if (typeof skills === 'string')
      skillList = skills
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    if (!skillList.length) {
      return res.status(400).json({ error: 'At least one skill/category is required' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || ''),
      passwordHash,
      role: 'provider',
      emailOTP: otp,
      otpExpiry,
      isVerified: false,
    });

    await Provider.create({
      userId: user._id,
      name: String(name).trim(),
      skills: skillList,
      locationText: String(locationText).trim(),
      approved: false,
    });

    // Send email without waiting
    sendOtpEmail(user.email, otp).catch(err => 
      console.error('Failed to send OTP email:', err)
    );

    return res.status(201).json({ 
      status: 'VERIFICATION_REQUIRED', 
      message: 'OTP sent to your email',
      email: user.email
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'Email already in use' });
    }
    return res.status(500).json({ error: 'Provider registration failed' });
  }
}

async function login(req, res) {
  try {
    const { email, password, role: expectedRole } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' });

    const msg = roleMismatchMessage(user.role, expectedRole);
    if (msg) return res.status(403).json({ error: msg });

    if (!user.isVerified) {
      // Re-send OTP (non-blocking)
      const otp = generateOtp();
      user.emailOTP = otp;
      user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();
      
      // Send email without waiting
      sendOtpEmail(user.email, otp).catch(err => 
        console.error('Failed to send OTP email:', err)
      );

      return res.status(403).json({ 
        status: 'VERIFICATION_REQUIRED', 
        error: 'Email not verified. A new OTP has been sent.',
        email: user.email
      });
    }

    const token = signToken(user);
    return res.json({ token, user });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed' });
  }
}

async function verifyEmailOtp(req, res) {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.isVerified) return res.status(400).json({ error: 'Email already verified' });
    if (user.emailOTP !== otp) return res.status(401).json({ error: 'Invalid OTP' });
    if (user.otpExpiry < new Date()) return res.status(401).json({ error: 'OTP expired' });

    user.isVerified = true;
    user.emailOTP = null;
    user.otpExpiry = null;
    await user.save();

    const token = signToken(user);
    return res.json({ message: 'Email verified successfully', token, user });
  } catch (err) {
    return res.status(500).json({ error: 'Verification failed' });
  }
}

async function resendOtp(req, res) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const otp = generateOtp();
    user.emailOTP = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    
    // Send email without waiting
    sendOtpEmail(user.email, otp).catch(err => 
      console.error('Failed to send OTP email:', err)
    );

    return res.json({ message: 'New OTP sent to your email' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to resend OTP' });
  }
}

async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ error: 'No account found with this email' });

    const otp = generateOtp();
    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    // Send email without waiting
    sendResetOtpEmail(user.email, otp).catch(err => 
      console.error('Failed to send reset OTP email:', err)
    );
    
    return res.json({ message: 'Password reset OTP sent to your email' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to initiate password reset' });
  }
}

async function resetPassword(req, res) {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) return res.status(400).json({ error: 'All fields are required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.resetPasswordOTP !== otp) return res.status(401).json({ error: 'Invalid reset code' });
    if (user.resetPasswordOTPExpiry < new Date()) return res.status(401).json({ error: 'Reset code expired' });

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpiry = null;
    await user.save();

    return res.json({ message: 'Password reset successfully. You can now login.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to reset password' });
  }
}

async function me(req, res) {
  const userId = req.user?.sub;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({ user });
}

module.exports = { 
  register, 
  registerProvider, 
  login, 
  verifyEmailOtp, 
  resendOtp, 
  forgotPassword, 
  resetPassword, 
  me 
};

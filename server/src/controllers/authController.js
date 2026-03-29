const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const Provider = require('../models/Provider');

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

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || ''),
      passwordHash,
      role: 'customer',
    });

    const token = signToken(user);
    return res.status(201).json({ token, user });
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

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || ''),
      passwordHash,
      role: 'provider',
    });

    await Provider.create({
      userId: user._id,
      name: String(name).trim(),
      skills: skillList,
      locationText: String(locationText).trim(),
      approved: false,
    });

    const token = signToken(user);
    const userJson = user.toJSON();
    return res.status(201).json({ token, user: userJson });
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

    const token = signToken(user);
    return res.json({ token, user });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed' });
  }
}

async function me(req, res) {
  const userId = req.user?.sub;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({ user });
}

module.exports = { register, registerProvider, login, me };

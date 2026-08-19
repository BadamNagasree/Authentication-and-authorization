const bcrypt = require('bcryptjs');
const axios = require('axios');
const userService = require('../services/auth.service');
const { generateToken } = require('../utils/jwt');

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Name, email, and password are required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Password must be at least 6 characters long',
      });
    }

    const existingUser = await userService.findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'An account with this email already exists',
      });
    }

    // Hash password with bcrypt - NEVER store plain-text password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const user = await userService.createUser({
      name,
      email,
      passwordHash,
      role: 'user',
      authProvider: 'local',
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        auth_provider: user.auth_provider,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error('Error in register controller:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to register user',
    });
  }
};

/**
 * Login user with email & password
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Email and password are required',
      });
    }

    const user = await userService.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Invalid email or password',
      });
    }

    // Check if account uses Google provider exclusively with no password
    if (!user.password_hash) {
      return res.status(400).json({
        success: false,
        error: 'Authentication Error',
        message: 'This account was registered using Google. Please click "Continue with Google".',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        auth_provider: user.auth_provider,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error('Error in login controller:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to login',
    });
  }
};

/**
 * Clean & sanitize URL strings from environment variables
 */
const sanitizeUrl = (url, fallback = 'http://localhost:3000') => {
  if (!url) return fallback;
  let cleaned = String(url)
    .trim()
    .replace(/^["'=]+/, '')
    .replace(/["']+$/, '')
    .replace(/\s+/g, '')
    .replace(/\/+$/, '');

  if (!cleaned) return fallback;
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = `https://${cleaned}`;
  }
  return cleaned;
};

/**
 * Clean string env vars (remove leading =, quotes, whitespace)
 */
const sanitizeEnvString = (val) => {
  if (!val) return '';
  return String(val)
    .trim()
    .replace(/^["'=]+/, '')
    .replace(/["']+$/, '')
    .replace(/\s+/g, '');
};

/**
 * Initiate Google OAuth 2.0 flow
 * GET /api/auth/google
 */
const googleRedirect = (req, res) => {
  const googleClientId = sanitizeEnvString(process.env.GOOGLE_CLIENT_ID);
  const redirectUri = process.env.GOOGLE_CALLBACK_URL
    ? sanitizeUrl(process.env.GOOGLE_CALLBACK_URL)
    : `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
  const frontendUrl = sanitizeUrl(process.env.FRONTEND_URL, 'http://localhost:3000');

  // Demo fallback if Google Client ID is placeholder
  if (!googleClientId || googleClientId.includes('your-google-client-id')) {
    console.warn('⚠️ Google Client ID not configured. Simulating Google OAuth login for demo...');
    const demoGoogleUser = {
      id: 'demo_google_id_999',
      name: 'Google Demo User',
      email: 'google.demo@gmail.com',
      role: 'user',
      auth_provider: 'google',
    };

    // Find or create
    return userService
      .findUserByEmail(demoGoogleUser.email)
      .then(async (existing) => {
        let user = existing;
        if (!user) {
          user = await userService.createUser({
            name: demoGoogleUser.name,
            email: demoGoogleUser.email,
            role: 'user',
            googleId: demoGoogleUser.id,
            authProvider: 'google',
          });
        }
        const token = generateToken(user);
        return res.redirect(`${frontendUrl}/auth/callback?token=${token}&mode=demo`);
      })
      .catch((err) => {
        return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(err.message)}`);
      });
  }

  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${googleClientId}&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&response_type=code&scope=${encodeURIComponent('openid email profile')}&prompt=select_account`;

  return res.redirect(googleAuthUrl);
};

/**
 * Handle Google OAuth 2.0 Callback
 * GET /api/auth/google/callback
 */
const googleCallback = async (req, res) => {
  const { code, error } = req.query;
  const frontendUrl = sanitizeUrl(process.env.FRONTEND_URL, 'http://localhost:3000');

  if (error) {
    return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Google OAuth authorization denied')}`);
  }

  if (!code) {
    return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Missing OAuth authorization code')}`);
  }

  try {
    const googleClientId = sanitizeEnvString(process.env.GOOGLE_CLIENT_ID);
    const googleClientSecret = sanitizeEnvString(process.env.GOOGLE_CLIENT_SECRET);
    const redirectUri = process.env.GOOGLE_CALLBACK_URL
      ? sanitizeUrl(process.env.GOOGLE_CALLBACK_URL)
      : `${req.protocol}://${req.get('host')}/api/auth/google/callback`;

    // 1. Exchange authorization code for access token
    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
      code,
      client_id: googleClientId,
      client_secret: googleClientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });

    const { access_token } = tokenResponse.data;

    // 2. Fetch user profile from Google UserInfo endpoint
    const profileResponse = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const { id: googleId, email, name } = profileResponse.data;

    // 3. Find or create user in database
    let user = await userService.findUserByGoogleId(googleId);

    if (!user) {
      // Check if user exists by email
      user = await userService.findUserByEmail(email);
      if (user) {
        // Link googleId to existing user
        user = await userService.createUser({
          name: user.name,
          email: user.email,
          role: user.role,
          googleId,
          authProvider: 'google',
        });
      } else {
        // Create new user with default role 'user'
        user = await userService.createUser({
          name: name || 'Google User',
          email,
          role: 'user',
          googleId,
          authProvider: 'google',
        });
      }
    }

    // 4. Generate Application JWT
    const token = generateToken(user);

    // 5. Redirect back to frontend callback route with token
    return res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
  } catch (err) {
    console.error('Google OAuth error:', err.response?.data || err.message);
    return res.redirect(
      `${frontendUrl}/login?error=${encodeURIComponent('Failed to authenticate with Google: ' + (err.response?.data?.error_description || err.message))}`
    );
  }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

module.exports = {
  register,
  login,
  googleRedirect,
  googleCallback,
  logout,
};

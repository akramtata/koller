const axios = require('axios');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Google OAuth
const googleOAuth = async (req, res) => {
  try {
    const { code, redirectUri } = req.body;

    // Exchange code for access token
    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri
    });

    const { access_token } = tokenResponse.data;

    // Get user info from Google
    const userResponse = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    const googleUser = userResponse.data;

    // Check if user exists
    let user = await User.findOne({ email: googleUser.email });

    if (!user) {
      // Create new user
      user = new User({
        name: googleUser.name,
        email: googleUser.email,
        avatar: googleUser.picture,
        role: 'student',
        isActive: true,
        googleId: googleUser.id,
        isEmailVerified: true
      });
      await user.save();
    } else {
      // Update existing user with Google ID
      if (!user.googleId) {
        user.googleId = googleUser.id;
        await user.save();
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Google OAuth error:', error);
    res.status(500).json({ message: 'Google login failed' });
  }
};

// GitHub OAuth
const githubOAuth = async (req, res) => {
  try {
    const { code, redirectUri } = req.body;

    // Exchange code for access token
    const tokenResponse = await axios.post('https://github.com/login/oauth/access_token', {
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri
    }, {
      headers: { Accept: 'application/json' }
    });

    const { access_token } = tokenResponse.data;

    // Get user info from GitHub
    const userResponse = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    const githubUser = userResponse.data;

    // Get user email
    const emailResponse = await axios.get('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    const primaryEmail = emailResponse.data.find(email => email.primary)?.email || githubUser.email;

    // Check if user exists
    let user = await User.findOne({ email: primaryEmail });

    if (!user) {
      // Create new user
      user = new User({
        name: githubUser.name || githubUser.login,
        email: primaryEmail,
        avatar: githubUser.avatar_url,
        role: 'student',
        isActive: true,
        githubId: githubUser.id,
        isEmailVerified: true
      });
      await user.save();
    } else {
      // Update existing user with GitHub ID
      if (!user.githubId) {
        user.githubId = githubUser.id;
        await user.save();
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('GitHub OAuth error:', error);
    res.status(500).json({ message: 'GitHub login failed' });
  }
};

// Apple OAuth
const appleOAuth = async (req, res) => {
  try {
    const { code, redirectUri } = req.body;

    // Exchange code for access token
    const tokenResponse = await axios.post('https://appleid.apple.com/auth/token', {
      client_id: process.env.APPLE_CLIENT_ID,
      client_secret: process.env.APPLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri
    });

    const { access_token, id_token } = tokenResponse.data;

    // Decode ID token to get user info
    const decodedToken = jwt.decode(id_token);
    const appleUser = decodedToken;

    // Check if user exists
    let user = await User.findOne({ email: appleUser.email });

    if (!user) {
      // Create new user
      user = new User({
        name: `${appleUser.given_name} ${appleUser.family_name}`,
        email: appleUser.email,
        role: 'student',
        isActive: true,
        appleId: appleUser.sub,
        isEmailVerified: true
      });
      await user.save();
    } else {
      // Update existing user with Apple ID
      if (!user.appleId) {
        user.appleId = appleUser.sub;
        await user.save();
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Apple OAuth error:', error);
    res.status(500).json({ message: 'Apple login failed' });
  }
};

module.exports = {
  googleOAuth,
  githubOAuth,
  appleOAuth
};

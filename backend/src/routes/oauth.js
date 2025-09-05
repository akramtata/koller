const express = require('express');
const router = express.Router();
const oauthController = require('../controllers/oauthController');

// OAuth callback routes
router.post('/google', oauthController.googleOAuth);
router.post('/github', oauthController.githubOAuth);
router.post('/apple', oauthController.appleOAuth);

module.exports = router;

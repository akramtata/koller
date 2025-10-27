const Organization = require('../models/Organization');

/**
 * Multi-Tenant Middleware
 * Extracts organization context and enforces data isolation
 */

// Load organization context for authenticated users
exports.setOrganizationContext = async (req, res, next) => {
  try {
    // If user is authenticated, load their organization
    if (req.user && req.user.organization) {
      const organization = await Organization.findById(req.user.organization);
      
      if (!organization) {
        return res.status(404).json({
          status: 'error',
          message: 'Organization not found'
        });
      }

      // Check if organization subscription is active
      if (!organization.isSubscriptionActive() && organization.subscription.status !== 'trial') {
        return res.status(403).json({
          status: 'error',
          message: 'Your organization subscription has expired'
        });
      }

      // Attach organization to request
      req.organization = organization;
      req.organizationId = organization._id;
    }

    next();
  } catch (error) {
    console.error('Organization context error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to load organization context'
    });
  }
};

// Enforce organization requirement
exports.requireOrganization = (req, res, next) => {
  if (!req.organization) {
    return res.status(403).json({
      status: 'error',
      message: 'Organization context required'
    });
  }
  next();
};

// Check if user belongs to the organization
exports.checkOrganizationAccess = async (req, res, next) => {
  try {
    if (!req.user || !req.organization) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Verify user belongs to this organization
    if (req.user.organization.toString() !== req.organizationId.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have access to this organization'
      });
    }

    next();
  } catch (error) {
    console.error('Organization access check error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during access check'
    });
  }
};

// Check if organization can add new users (subscription limit)
exports.checkUserLimit = async (req, res, next) => {
  try {
    if (!req.organization) {
      return res.status(404).json({
        status: 'error',
        message: 'Organization not found'
      });
    }

    // Check if organization can add users
    if (!req.organization.canAddUser()) {
      return res.status(403).json({
        status: 'error',
        message: `User limit reached for ${req.organization.name}. Current: ${req.organization.statistics.totalUsers}/${req.organization.subscription.maxUsers}. Please upgrade your plan.`
      });
    }

    next();
  } catch (error) {
    console.error('User limit check error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during limit check'
    });
  }
};

// Check if organization can add new courses (subscription limit)
exports.checkCourseLimit = async (req, res, next) => {
  try {
    if (!req.organization) {
      return res.status(404).json({
        status: 'error',
        message: 'Organization not found'
      });
    }

    // Check if organization can add courses
    if (!req.organization.canAddCourse()) {
      return res.status(403).json({
        status: 'error',
        message: `Course limit reached for ${req.organization.name}. Current: ${req.organization.statistics.totalCourses}/${req.organization.subscription.maxCourses}. Please upgrade your plan.`
      });
    }

    next();
  } catch (error) {
    console.error('Course limit check error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during limit check'
    });
  }
};

// Check if organization has access to a feature
exports.checkFeatureAccess = (featureName) => {
  return (req, res, next) => {
    try {
      if (!req.organization) {
        return res.status(404).json({
          status: 'error',
          message: 'Organization not found'
        });
      }

      // Check if feature is enabled for this organization
      if (!req.organization.isFeatureEnabled(featureName)) {
        return res.status(403).json({
          status: 'error',
          message: `Feature '${featureName}' is not available for your subscription plan. Please upgrade to access this feature.`
        });
      }

      next();
    } catch (error) {
      console.error('Feature access check error:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Internal server error during feature check'
      });
    }
  };
};

// Check if organization subscription is active
exports.requireActiveSubscription = (req, res, next) => {
  try {
    if (!req.organization) {
      return res.status(404).json({
        status: 'error',
        message: 'Organization not found'
      });
    }

    // Check if organization is in trial or has active subscription
    if (!req.organization.isSubscriptionActive() && !req.organization.isInTrial()) {
      return res.status(403).json({
        status: 'error',
        message: 'Your organization subscription has expired or been cancelled'
      });
    }

    next();
  } catch (error) {
    console.error('Subscription check error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during subscription check'
    });
  }
};

// Query filter to automatically scope to organization
exports.scopeToOrganization = (req, res, next) => {
  try {
    // Add organization filter to query if organization context exists
    if (req.organizationId && req.query) {
      // This ensures all queries are scoped to the user's organization
      // Controllers should use req.organizationId when querying the database
      req.query.organization = req.organizationId;
    }

    next();
  } catch (error) {
    console.error('Organization scoping error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during query scoping'
    });
  }
};

module.exports = {
  setOrganizationContext,
  requireOrganization,
  checkOrganizationAccess,
  checkUserLimit,
  checkCourseLimit,
  checkFeatureAccess,
  requireActiveSubscription,
  scopeToOrganization
};


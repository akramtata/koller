# Multi-Tenant Middleware Guide

## Overview

This guide explains how to use the multi-tenant middleware to ensure complete data isolation between organizations in your SaaS platform.

## Middleware Components

### 1. `setOrganizationContext`
Loads and validates the user's organization, making it available in all subsequent middleware and route handlers.

**Usage:**
```javascript
router.get('/example', protect, setOrganizationContext, getExample);
```

### 2. `requireOrganization`
Ensures the request has organization context. Use after authentication.

**Usage:**
```javascript
router.get('/example', protect, requireOrganization, getExample);
```

### 3. `checkOrganizationAccess`
Verifies the authenticated user belongs to the organization they're accessing.

**Usage:**
```javascript
router.get('/example', protect, setOrganizationContext, checkOrganizationAccess, getExample);
```

### 4. `checkUserLimit`
Checks if organization has reached its user limit based on subscription.

**Usage:**
```javascript
router.post('/users', protect, setOrganizationContext, checkUserLimit, createUser);
```

### 5. `checkCourseLimit`
Checks if organization has reached its course limit based on subscription.

**Usage:**
```javascript
router.post('/courses', protect, setOrganizationContext, checkCourseLimit, createCourse);
```

### 6. `checkFeatureAccess(featureName)`
Checks if a specific feature is enabled for the organization's plan.

**Usage:**
```javascript
router.post('/advanced-feature', 
  protect, 
  setOrganizationContext, 
  checkFeatureAccess('advanced_analytics'), 
  useFeature
);
```

### 7. `requireActiveSubscription`
Ensures organization has an active subscription (not expired or cancelled).

**Usage:**
```javascript
router.get('/premium', protect, setOrganizationContext, requireActiveSubscription, getPremium);
```

### 8. `scopeToOrganization`
Automatically adds organization filter to queries. Note: This is a helper - you should manually filter queries in controllers.

**Usage:**
```javascript
router.get('/example', protect, setOrganizationContext, scopeToOrganization, getExample);
```

## Example Route Implementation

### Creating a Scoped Route

```javascript
// In your controller
exports.getCourses = async (req, res) => {
  try {
    // Manually scope to organization
    const courses = await Course.find({ 
      organization: req.organizationId 
    }).populate('instructor');

    res.status(200).json({
      status: 'success',
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// In your routes
router.get(
  '/courses',
  protect,
  setOrganizationContext,
  requireOrganization,
  checkOrganizationAccess,
  getCourses
);
```

### Creating an Organization-Scoped Resource

```javascript
exports.createCourse = async (req, res) => {
  try {
    const course = await Course.create({
      ...req.body,
      instructor: req.user.id,
      organization: req.organizationId, // CRITICAL: Always set organization
      createdBy: req.user.id
    });

    res.status(201).json({
      status: 'success',
      data: course
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};
```

## Best Practices

### 1. Always Set Organization on Creation
```javascript
const newResource = await Resource.create({
  ...data,
  organization: req.organizationId, // Always include
  createdBy: req.user.id
});
```

### 2. Always Filter by Organization in Queries
```javascript
// ✅ Good
const resources = await Resource.find({ organization: req.organizationId });

// ❌ Bad - data leak risk
const resources = await Resource.find({});
```

### 3. Use Middleware Chain
```javascript
// Recommended order
router.post(
  '/resources',
  protect,                      // 1. Authenticate user
  setOrganizationContext,       // 2. Load organization
  requireOrganization,          // 3. Ensure organization exists
  checkOrganizationAccess,      // 4. Verify access
  checkFeatureAccess('feature'), // 5. Check feature (if needed)
  createResource               // 6. Handle request
);
```

### 4. Update Organization Statistics
```javascript
// After creating user
await Organization.findByIdAndUpdate(req.organizationId, {
  $inc: { 'statistics.totalUsers': 1 }
});

// After creating course
await Organization.findByIdAndUpdate(req.organizationId, {
  $inc: { 'statistics.totalCourses': 1 }
});
```

## Security Considerations

### Data Isolation
- **Never** query without organization filter
- **Always** verify user belongs to organization
- **Always** set organization on resource creation
- Use middleware chain for sensitive operations

### Subscription Limits
- Check user limit before creating users
- Check course limit before creating courses
- Update statistics after resource creation

### Feature Gating
- Use `checkFeatureAccess` for premium features
- Check `organization.isFeatureEnabled()` in business logic
- Return helpful upgrade messages

## Testing Multi-Tenancy

### Manual Testing
```javascript
// Create two organizations
const org1 = await Organization.create({ name: 'Org 1', ... });
const org2 = await Organization.create({ name: 'Org 2', ... });

// Create users in each
const user1 = await User.create({ email: 'user1@org1.com', organization: org1._id, ... });
const user2 = await User.create({ email: 'user2@org2.com', organization: org2._id, ... });

// Login as user1 and create a course
const token1 = generateToken(user1);
const course1 = await createCourseWithToken(token1, { title: 'Course 1' });

// Login as user2 and try to access course1
const token2 = generateToken(user2);
// Should return 404 - course not found for user2's organization
await getCourseWithToken(token2, course1._id);

// Login as user1 and try to access course1
// Should succeed - course belongs to user1's organization
await getCourseWithToken(token1, course1._id);
```

## Common Patterns

### Pattern 1: List Resources for Organization
```javascript
exports.listResources = async (req, res) => {
  const resources = await Resource.find({ organization: req.organizationId });
  res.json({ data: resources });
};
```

### Pattern 2: Create Resource with Organization
```javascript
exports.createResource = async (req, res) => {
  const resource = await Resource.create({
    ...req.body,
    organization: req.organizationId
  });
  res.json({ data: resource });
};
```

### Pattern 3: Update Resource (with ownership check)
```javascript
exports.updateResource = async (req, res) => {
  const resource = await Resource.findOne({
    _id: req.params.id,
    organization: req.organizationId // CRITICAL
  });

  if (!resource) {
    return res.status(404).json({ message: 'Resource not found' });
  }

  // Update and save
  Object.assign(resource, req.body);
  await resource.save();

  res.json({ data: resource });
};
```

### Pattern 4: Delete Resource (with ownership check)
```javascript
exports.deleteResource = async (req, res) => {
  const resource = await Resource.findOne({
    _id: req.params.id,
    organization: req.organizationId // CRITICAL
  });

  if (!resource) {
    return res.status(404).json({ message: 'Resource not found' });
  }

  await resource.remove();
  res.json({ message: 'Deleted successfully' });
};
```

## Migration Checklist

When adding multi-tenancy to existing routes:

- [ ] Add `organization` field to User model
- [ ] Add `organization` field to all resource models
- [ ] Add middleware to routes: `setOrganizationContext`
- [ ] Add organization filter to all queries
- [ ] Add organization on all creates
- [ ] Test data isolation between organizations
- [ ] Add organization statistics tracking
- [ ] Update seed data to include organizations

## Notes

- Super admins can access all organizations (if you implement that role)
- Organization context is added to `req.organizationId`
- Organization object is added to `req.organization`
- Always verify organization in sensitive operations
- Check subscription status before creating resources


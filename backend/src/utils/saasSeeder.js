const mongoose = require('mongoose');
const Organization = require('../models/Organization');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const User = require('../models/User');
const Department = require('../models/Department');
const Course = require('../models/Course');
const Analytics = require('../models/Analytics');

const seedSubscriptionPlans = async () => {
  console.log('🌱 Seeding subscription plans...');
  
  const plans = [
    {
      name: 'Starter',
      slug: 'starter',
      description: 'Perfect for small institutions and individual instructors',
      type: 'basic',
      isActive: true,
      isPopular: false,
      pricing: {
        monthly: 29,
        annual: 19,
        currency: 'USD',
        billingCycle: 'both',
        discount: 25,
        setupFee: 0,
        trialDays: 14
      },
      limits: {
        users: 100,
        courses: 10,
        storage: 5000, // 5GB
        bandwidth: 10,
        apiCalls: 1000,
        customDomains: 0
      },
      features: [
        { name: 'Basic LMS Features', description: 'Core learning management capabilities', enabled: true, category: 'core' },
        { name: 'Student Management', description: 'Manage up to 100 students', enabled: true, category: 'core' },
        { name: 'Course Creation', description: 'Create up to 10 courses', enabled: true, category: 'core' },
        { name: 'Basic Analytics', description: 'Simple reporting and insights', enabled: true, category: 'core' },
        { name: 'Email Support', description: 'Email support during business hours', enabled: true, category: 'core' },
        { name: 'Mobile App', description: 'Access via mobile application', enabled: true, category: 'core' },
        { name: 'Standard Integrations', description: 'Basic third-party integrations', enabled: true, category: 'core' },
        { name: 'File Storage', description: '5GB storage for course materials', enabled: true, category: 'core' }
      ],
      restrictions: {
        maxFileSize: 10,
        allowedFileTypes: ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'mp4', 'mp3'],
        maxCourseDuration: 50,
        maxAssignmentSize: 25
      },
      support: {
        level: 'basic',
        responseTime: '24h',
        channels: ['email'],
        hours: 'business-hours'
      },
      metadata: {
        sortOrder: 1,
        category: 'starter'
      }
    },
    {
      name: 'Professional',
      slug: 'professional',
      description: 'Ideal for growing educational institutions',
      type: 'professional',
      isActive: true,
      isPopular: false,
      pricing: {
        monthly: 79,
        annual: 59,
        currency: 'USD',
        billingCycle: 'both',
        discount: 25,
        setupFee: 0,
        trialDays: 14
      },
      limits: {
        users: 500,
        courses: 50,
        storage: 25000, // 25GB
        bandwidth: 25,
        apiCalls: 5000,
        customDomains: 1
      },
      features: [
        { name: 'Everything in Starter', description: 'All Starter plan features', enabled: true, category: 'core' },
        { name: 'Advanced Analytics', description: 'Comprehensive reporting and insights', enabled: true, category: 'advanced' },
        { name: 'Priority Support', description: 'Faster response times', enabled: true, category: 'advanced' },
        { name: 'White-label Options', description: 'Custom branding capabilities', enabled: true, category: 'advanced' },
        { name: 'Advanced Integrations', description: 'Extended third-party integrations', enabled: true, category: 'advanced' },
        { name: 'API Access', description: 'REST API for custom development', enabled: true, category: 'advanced' },
        { name: 'Custom Reporting', description: 'Build custom reports and dashboards', enabled: true, category: 'advanced' },
        { name: 'Advanced Security', description: 'Enhanced security features', enabled: true, category: 'advanced' },
        { name: 'Bulk Operations', description: 'Manage multiple items at once', enabled: true, category: 'advanced' },
        { name: 'Advanced Assessment', description: 'Sophisticated testing and evaluation tools', enabled: true, category: 'advanced' }
      ],
      restrictions: {
        maxFileSize: 25,
        allowedFileTypes: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'jpg', 'jpeg', 'png', 'gif', 'mp4', 'avi', 'mov', 'mp3', 'wav', 'zip'],
        maxCourseDuration: 100,
        maxAssignmentSize: 50
      },
      support: {
        level: 'priority',
        responseTime: '12h',
        channels: ['email', 'chat'],
        hours: 'extended-hours'
      },
      metadata: {
        sortOrder: 2,
        category: 'growth'
      }
    },
    {
      name: 'Enterprise',
      slug: 'enterprise',
      description: 'Advanced features for large institutions',
      type: 'enterprise',
      isActive: true,
      isPopular: true,
      pricing: {
        monthly: 199,
        annual: 149,
        currency: 'USD',
        billingCycle: 'both',
        discount: 25,
        setupFee: 0,
        trialDays: 14
      },
      limits: {
        users: -1, // Unlimited
        courses: -1, // Unlimited
        storage: 100000, // 100GB
        bandwidth: 100,
        apiCalls: 50000,
        customDomains: 5
      },
      features: [
        { name: 'Everything in Professional', description: 'All Professional plan features', enabled: true, category: 'core' },
        { name: 'Unlimited Users & Courses', description: 'No limits on users or courses', enabled: true, category: 'premium' },
        { name: 'Enterprise Analytics', description: 'Advanced business intelligence', enabled: true, category: 'premium' },
        { name: '24/7 Phone Support', description: 'Round-the-clock phone support', enabled: true, category: 'premium' },
        { name: 'Advanced Security', description: 'Enterprise-grade security features', enabled: true, category: 'premium' },
        { name: 'Custom Domain', description: 'Use your own domain name', enabled: true, category: 'premium' },
        { name: 'SSO Integration', description: 'Single sign-on capabilities', enabled: true, category: 'premium' },
        { name: 'Advanced Compliance', description: 'Meet regulatory requirements', enabled: true, category: 'premium' },
        { name: 'Dedicated Success Manager', description: 'Personal success manager', enabled: true, category: 'premium' },
        { name: 'Custom Training', description: 'Tailored training sessions', enabled: true, category: 'premium' },
        { name: 'Advanced Integrations', description: '1,500+ enterprise integrations', enabled: true, category: 'premium' },
        { name: 'Advanced Governance', description: 'Comprehensive governance tools', enabled: true, category: 'premium' }
      ],
      restrictions: {
        maxFileSize: 50,
        allowedFileTypes: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'jpg', 'jpeg', 'png', 'gif', 'mp4', 'avi', 'mov', 'mp3', 'wav', 'zip', 'rar'],
        maxCourseDuration: 200,
        maxAssignmentSize: 100
      },
      support: {
        level: 'dedicated',
        responseTime: '4h',
        channels: ['email', 'chat', 'phone', 'video-call'],
        hours: '24-7'
      },
      metadata: {
        sortOrder: 3,
        category: 'scale'
      }
    },
    {
      name: 'Enterprise Plus',
      slug: 'enterprise-plus',
      description: 'The ultimate LMS solution for enterprise needs',
      type: 'enterprise',
      isActive: true,
      isPopular: false,
      isCustom: true,
      pricing: {
        monthly: null,
        annual: null,
        currency: 'USD',
        billingCycle: 'both',
        discount: 0,
        setupFee: 0,
        trialDays: 14
      },
      limits: {
        users: -1, // Unlimited
        courses: -1, // Unlimited
        storage: -1, // Unlimited
        bandwidth: -1, // Unlimited
        apiCalls: -1, // Unlimited
        customDomains: -1 // Unlimited
      },
      features: [
        { name: 'Everything in Enterprise', description: 'All Enterprise plan features', enabled: true, category: 'core' },
        { name: 'Unlimited Storage', description: 'No storage limitations', enabled: true, category: 'enterprise' },
        { name: 'Advanced AI Features', description: 'AI-powered learning insights', enabled: true, category: 'enterprise' },
        { name: 'Custom Development', description: 'Custom feature development', enabled: true, category: 'enterprise' },
        { name: 'On-Premise Option', description: 'Deploy on your infrastructure', enabled: true, category: 'enterprise' },
        { name: 'Advanced Governance', description: 'Comprehensive governance suite', enabled: true, category: 'enterprise' },
        { name: 'Multi-Tenant Support', description: 'Support for multiple organizations', enabled: true, category: 'enterprise' },
        { name: 'Custom Integrations', description: 'Build custom integrations', enabled: true, category: 'enterprise' },
        { name: 'Dedicated Infrastructure', description: 'Dedicated server infrastructure', enabled: true, category: 'enterprise' },
        { name: 'SLA Guarantees', description: 'Service level agreement guarantees', enabled: true, category: 'enterprise' },
        { name: 'Advanced Reporting', description: 'Custom reporting and analytics', enabled: true, category: 'enterprise' },
        { name: 'Enterprise SSO', description: 'Advanced single sign-on', enabled: true, category: 'enterprise' }
      ],
      restrictions: {
        maxFileSize: 150,
        allowedFileTypes: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'jpg', 'jpeg', 'png', 'gif', 'mp4', 'avi', 'mov', 'mp3', 'wav', 'zip', 'rar'],
        maxCourseDuration: -1, // Unlimited
        maxAssignmentSize: 200
      },
      support: {
        level: 'dedicated',
        responseTime: '2h',
        channels: ['email', 'chat', 'phone', 'video-call', 'ticket'],
        hours: '24-7'
      },
      metadata: {
        sortOrder: 4,
        category: 'enterprise'
      }
    }
  ];
  
  for (const planData of plans) {
    const existingPlan = await SubscriptionPlan.findOne({ slug: planData.slug });
    if (!existingPlan) {
      const plan = new SubscriptionPlan(planData);
      await plan.save();
      console.log(`✅ Created plan: ${plan.name}`);
    } else {
      console.log(`⏭️  Plan already exists: ${planData.name}`);
    }
  }
  
  console.log('✅ Subscription plans seeded successfully!');
};

const seedSampleOrganizations = async () => {
  console.log('🌱 Seeding sample organizations...');
  
  // Get the first admin user
  const adminUser = await User.findOne({ role: 'admin' });
  if (!adminUser) {
    console.log('⚠️  No admin user found. Please run the main seeder first.');
    return;
  }
  
  // Get subscription plans
  const starterPlan = await SubscriptionPlan.findOne({ slug: 'starter' });
  const professionalPlan = await SubscriptionPlan.findOne({ slug: 'professional' });
  const enterprisePlan = await SubscriptionPlan.findOne({ slug: 'enterprise' });
  
  const organizations = [
    {
      name: 'TaTa University',
      slug: 'tata-university',
      type: 'university',
      description: 'A leading university committed to academic excellence and innovation',
      contactInfo: {
        email: 'info@tata.edu',
        phone: '+1-555-0123',
        address: {
          street: '123 University Ave',
          city: 'Academic City',
          state: 'Education State',
          zipCode: '12345',
          country: 'United States'
        }
      },
      subscription: {
        plan: starterPlan._id,
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        trialEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
        maxUsers: starterPlan.limits.users,
        maxCourses: starterPlan.limits.courses,
        maxStorage: starterPlan.limits.storage,
        features: starterPlan.features.map(f => ({ name: f.name, enabled: f.enabled, limit: f.limit })),
        autoRenew: true
      },
      billing: {
        currency: 'USD',
        monthlyPrice: starterPlan.pricing.monthly,
        annualPrice: starterPlan.pricing.annual,
        discount: starterPlan.pricing.discount
      },
      settings: {
        branding: {
          primaryColor: '#3B82F6',
          secondaryColor: '#1F2937'
        },
        features: {
          enableAnalytics: true,
          enableAPI: false,
          enableSSO: false,
          enableWhiteLabel: false,
          enableCustomDomain: false,
          enableAdvancedSecurity: false
        }
      },
      statistics: {
        totalUsers: 85,
        totalCourses: 8,
        totalRevenue: starterPlan.pricing.monthly * 12,
        monthlyActiveUsers: 75,
        courseCompletionRate: 78,
        averageUserRating: 4.2
      },
      status: 'active',
      isVerified: true
    },
    {
      name: 'Tech Institute',
      slug: 'tech-institute',
      type: 'training-center',
      description: 'Professional training institute specializing in technology and innovation',
      contactInfo: {
        email: 'contact@techinstitute.com',
        phone: '+1-555-0456',
        address: {
          street: '456 Innovation Blvd',
          city: 'Tech City',
          state: 'Innovation State',
          zipCode: '67890',
          country: 'United States'
        }
      },
      subscription: {
        plan: professionalPlan._id,
        status: 'active',
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Started 30 days ago
        endDate: new Date(Date.now() + 335 * 24 * 60 * 60 * 1000), // 1 year from start
        trialEndDate: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000), // Trial ended 16 days ago
        maxUsers: professionalPlan.limits.users,
        maxCourses: professionalPlan.limits.courses,
        maxStorage: professionalPlan.limits.storage,
        features: professionalPlan.features.map(f => ({ name: f.name, enabled: f.enabled, limit: f.limit })),
        autoRenew: true
      },
      billing: {
        currency: 'USD',
        monthlyPrice: professionalPlan.pricing.monthly,
        annualPrice: professionalPlan.pricing.annual,
        discount: professionalPlan.pricing.discount
      },
      settings: {
        branding: {
          primaryColor: '#10B981',
          secondaryColor: '#059669'
        },
        features: {
          enableAnalytics: true,
          enableAPI: true,
          enableSSO: false,
          enableWhiteLabel: true,
          enableCustomDomain: true,
          enableAdvancedSecurity: false
        }
      },
      statistics: {
        totalUsers: 320,
        totalCourses: 35,
        totalRevenue: professionalPlan.pricing.monthly * 12,
        monthlyActiveUsers: 285,
        courseCompletionRate: 82,
        averageUserRating: 4.5
      },
      status: 'active',
      isVerified: true
    },
    {
      name: 'Global Education Corp',
      slug: 'global-education-corp',
      type: 'corporate',
      description: 'Multinational corporation providing comprehensive educational solutions',
      contactInfo: {
        email: 'info@globaleducation.com',
        phone: '+1-555-0789',
        address: {
          street: '789 Corporate Plaza',
          city: 'Business City',
          state: 'Corporate State',
          zipCode: '11111',
          country: 'United States'
        }
      },
      subscription: {
        plan: enterprisePlan._id,
        status: 'active',
        startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Started 90 days ago
        endDate: new Date(Date.now() + 275 * 24 * 60 * 60 * 1000), // 1 year from start
        trialEndDate: new Date(Date.now() - 76 * 24 * 60 * 60 * 1000), // Trial ended 76 days ago
        maxUsers: enterprisePlan.limits.users,
        maxCourses: enterprisePlan.limits.courses,
        maxStorage: enterprisePlan.limits.storage,
        features: enterprisePlan.features.map(f => ({ name: f.name, enabled: f.enabled, limit: f.limit })),
        autoRenew: true
      },
      billing: {
        currency: 'USD',
        monthlyPrice: enterprisePlan.pricing.monthly,
        annualPrice: enterprisePlan.pricing.annual,
        discount: enterprisePlan.pricing.discount
      },
      settings: {
        branding: {
          primaryColor: '#8B5CF6',
          secondaryColor: '#7C3AED'
        },
        features: {
          enableAnalytics: true,
          enableAPI: true,
          enableSSO: true,
          enableWhiteLabel: true,
          enableCustomDomain: true,
          enableAdvancedSecurity: true
        }
      },
      statistics: {
        totalUsers: 1200,
        totalCourses: 150,
        totalRevenue: enterprisePlan.pricing.monthly * 12,
        monthlyActiveUsers: 1100,
        courseCompletionRate: 88,
        averageUserRating: 4.7
      },
      status: 'active',
      isVerified: true
    }
  ];
  
  for (const orgData of organizations) {
    const existingOrg = await Organization.findOne({ slug: orgData.slug });
    if (!existingOrg) {
      const organization = new Organization(orgData);
      await organization.save();
      console.log(`✅ Created organization: ${organization.name}`);
    } else {
      console.log(`⏭️  Organization already exists: ${orgData.name}`);
    }
  }
  
  console.log('✅ Sample organizations seeded successfully!');
};

const seedAnalytics = async () => {
  console.log('🌱 Seeding sample analytics data...');
  
  const organizations = await Organization.find();
  
  for (const org of organizations) {
    // Generate some sample analytics data
    const analyticsData = [
      {
        organization: org._id,
        type: 'business',
        category: 'subscription',
        action: 'plan_subscribed',
        value: org.billing.monthlyPrice,
        metadata: {
          planName: 'Sample Plan',
          planType: 'basic'
        }
      },
      {
        organization: org._id,
        type: 'user_behavior',
        category: 'user',
        action: 'user_registered',
        value: 1,
        metadata: {
          userType: 'student'
        }
      },
      {
        organization: org._id,
        type: 'performance',
        category: 'system',
        action: 'page_load',
        value: 1200, // 1.2 seconds
        performance: {
          loadTime: 1200,
          responseTime: 800
        }
      }
    ];
    
    for (const analyticsDataItem of analyticsData) {
      const analytics = new Analytics(analyticsDataItem);
      await analytics.save();
    }
  }
  
  console.log('✅ Sample analytics data seeded successfully!');
};

const seedSaaSData = async () => {
  try {
    console.log('🚀 Starting SaaS data seeding...');
    
    await seedSubscriptionPlans();
    await seedSampleOrganizations();
    await seedAnalytics();
    
    console.log('🎉 SaaS data seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log('- Subscription plans created');
    console.log('- Sample organizations created');
    console.log('- Analytics data generated');
    console.log('\n💡 You can now test the SaaS functionality!');
    
  } catch (error) {
    console.error('❌ Error seeding SaaS data:', error);
    process.exit(1);
  }
};

// Run seeder if called directly
if (require.main === module) {
  seedSaaSData();
}

module.exports = { seedSaaSData };

const mongoose = require('mongoose');
require('dotenv').config({ path: './config.env' });

// Import models
const Organization = require('../models/Organization');
const SubscriptionPlan = require('../models/SubscriptionPlan');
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
        { name: 'Email Support', description: 'Email support during business hours', enabled: true, category: 'core' }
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
      isPopular: true,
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
        { name: 'API Access', description: 'REST API for custom development', enabled: true, category: 'advanced' }
      ],
      restrictions: {
        maxFileSize: 25,
        allowedFileTypes: ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'mp4', 'mp3', 'zip', 'rar'],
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
      description: 'For large institutions with advanced needs',
      type: 'enterprise',
      isActive: true,
      isPopular: false,
      pricing: {
        monthly: 199,
        annual: 149,
        currency: 'USD',
        billingCycle: 'both',
        discount: 25,
        setupFee: 99,
        trialDays: 30
      },
      limits: {
        users: 2000,
        courses: 200,
        storage: 100000, // 100GB
        bandwidth: 100,
        apiCalls: 25000,
        customDomains: 3
      },
      features: [
        { name: 'Everything in Professional', description: 'All Professional plan features', enabled: true, category: 'core' },
        { name: 'Advanced Security', description: 'SSO, 2FA, and compliance features', enabled: true, category: 'enterprise' },
        { name: 'Custom Integrations', description: 'Dedicated integration support', enabled: true, category: 'enterprise' },
        { name: 'Dedicated Support', description: 'Personal account manager', enabled: true, category: 'enterprise' },
        { name: 'Custom Branding', description: 'Full white-label solution', enabled: true, category: 'enterprise' }
      ],
              restrictions: {
          maxFileSize: 50,
          allowedFileTypes: ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'mp4', 'mp3', 'zip', 'rar'],
          maxCourseDuration: 200,
          maxAssignmentSize: 100
        },
              support: {
          level: 'dedicated',
          responseTime: '2h',
          channels: ['email', 'chat', 'phone'],
          hours: '24-7'
        },
      metadata: {
        sortOrder: 3,
        category: 'enterprise'
      }
    },
    {
      name: 'Enterprise Plus',
      slug: 'enterprise-plus',
      description: 'Custom solution for enterprise institutions',
      type: 'custom',
      isActive: true,
      isPopular: false,
            pricing: {
        monthly: 499, // Custom pricing
        annual: 399,
        currency: 'USD',
        billingCycle: 'both',
        discount: 20,
        setupFee: 0,
        trialDays: 60
      },
      limits: {
        users: 10000, // High limit instead of unlimited
        courses: 1000, // High limit instead of unlimited
        storage: 1000000, // 1TB
        bandwidth: 1000,
        apiCalls: 100000,
        customDomains: 10 // High limit instead of unlimited
      },
      features: [
        { name: 'Everything in Enterprise', description: 'All Enterprise plan features', enabled: true, category: 'core' },
        { name: 'Custom Development', description: 'Tailored features and integrations', enabled: true, category: 'enterprise' },
        { name: 'On-Premise Option', description: 'Deploy on your own infrastructure', enabled: true, category: 'enterprise' },
        { name: 'SLA Guarantee', description: '99.9% uptime guarantee', enabled: true, category: 'enterprise' },
        { name: 'Training & Onboarding', description: 'Comprehensive training program', enabled: true, category: 'enterprise' }
      ],
      restrictions: {
        maxFileSize: 100,
        allowedFileTypes: ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'mp4', 'mp3', 'zip', 'rar'],
        maxCourseDuration: 500, // High limit instead of unlimited
        maxAssignmentSize: 200 // High limit instead of unlimited
      },
      support: {
        level: 'dedicated',
        responseTime: '1h',
        channels: ['email', 'chat', 'phone'],
        hours: '24-7'
      },
      metadata: {
        sortOrder: 4,
        category: 'enterprise'
      }
    }
  ];

  try {
    // Clear existing plans
    await SubscriptionPlan.deleteMany({});
    console.log('🧹 Cleared existing subscription plans');

    // Create new plans
    const createdPlans = await SubscriptionPlan.insertMany(plans);
    console.log(`✅ Created ${createdPlans.length} subscription plans`);
    
    return createdPlans;
  } catch (error) {
    console.error('❌ Error seeding subscription plans:', error.message);
    throw error;
  }
};

const seedSampleOrganizations = async () => {
  console.log('🏢 Seeding sample organizations...');
  
  try {
    // Clear existing organizations
    await Organization.deleteMany({});
    console.log('🧹 Cleared existing organizations');

    const organizations = [
      {
        name: 'TaTa University',
        slug: 'tata-university',
        type: 'university',
        description: 'Leading educational institution committed to excellence',
        contactInfo: {
          email: 'info@tata.edu',
          phone: '15550123',
          address: {
            street: '123 Education Blvd',
            city: 'Academic City',
            state: 'CA',
            zipCode: '90210',
            country: 'USA'
          }
        },
        subscription: {
          plan: 'enterprise',
          status: 'active',
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
          maxUsers: 5000,
          maxCourses: 500,
          maxStorage: 500000
        },
        billing: {
          currency: 'USD',
          monthlyPrice: 199,
          annualPrice: 149,
          discount: 25
        },
        statistics: {
          totalUsers: 3200,
          totalCourses: 280,
          totalDepartments: 12,
          totalRevenue: 1500000
        },
        status: 'active'
      },
      {
        name: 'Tech Institute',
        slug: 'tech-institute',
        type: 'training-center',
        description: 'Specialized technology training and certification',
        contactInfo: {
          email: 'contact@techinstitute.com',
          phone: '15550456',
          address: {
            street: '456 Innovation Drive',
            city: 'Tech Valley',
            state: 'CA',
            zipCode: '94025',
            country: 'USA'
          }
        },
        subscription: {
          plan: 'professional',
          status: 'active',
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          maxUsers: 800,
          maxCourses: 75,
          maxStorage: 50000
        },
        billing: {
          currency: 'USD',
          monthlyPrice: 79,
          annualPrice: 59,
          discount: 25
        },
        statistics: {
          totalUsers: 650,
          totalCourses: 45,
          totalDepartments: 5,
          totalRevenue: 450000
        },
        status: 'active'
      },
      {
        name: 'Global Education Corp',
        slug: 'global-education-corp',
        type: 'corporate',
        description: 'International corporate training and development',
        contactInfo: {
          email: 'info@globaledcorp.com',
          phone: '15550789',
          address: {
            street: '789 Corporate Plaza',
            city: 'Business District',
            state: 'NY',
            zipCode: '10001',
            country: 'USA'
          }
        },
        subscription: {
          plan: 'enterprise',
          status: 'trial',
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          maxUsers: 10000,
          maxCourses: 1000,
          maxStorage: 1000000
        },
        billing: {
          currency: 'USD',
          monthlyPrice: 499,
          annualPrice: 399,
          discount: 20
        },
        statistics: {
          totalUsers: 0,
          totalCourses: 0,
          totalDepartments: 0,
          totalRevenue: 0
        },
        status: 'active'
      }
    ];

    const createdOrgs = await Organization.insertMany(organizations);
    console.log(`✅ Created ${createdOrgs.length} sample organizations`);
    
    return createdOrgs;
  } catch (error) {
    console.error('❌ Error seeding organizations:', error.message);
    throw error;
  }
};

const seedAnalytics = async () => {
  console.log('📊 Seeding sample analytics data...');
  
  try {
    // Clear existing analytics
    await Analytics.deleteMany({});
    console.log('🧹 Cleared existing analytics');

    // Get organization IDs
    const organizations = await Organization.find();
    if (organizations.length === 0) {
      console.log('⚠️ No organizations found, skipping analytics');
      return [];
    }

    const now = new Date();
    const analyticsData = [
      {
        organization: organizations[0]._id, // TaTa University
        type: 'user_behavior',
        category: 'user',
        action: 'login',
        label: 'daily_active_users',
        value: 1250,
        metadata: {
          page: '/dashboard',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          device: 'desktop',
          session: {
            id: 'session_123',
            duration: 3600,
            startTime: now,
            endTime: new Date(now.getTime() + 3600000)
          }
        },
        timestamp: now,
        date: {
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          day: now.getDate(),
          hour: now.getHours(),
          week: Math.ceil((now.getDate() + new Date(now.getFullYear(), now.getMonth(), 1).getDay()) / 7)
        },
        performance: {
          responseTime: 150,
          loadTime: 800
        }
      },
      {
        organization: organizations[1]._id, // Tech Institute
        type: 'business',
        category: 'course',
        action: 'course_finished',
        label: 'completion_rate',
        value: 78.5,
        metadata: {
          course: 'Advanced JavaScript',
          duration: 45,
          difficulty: 'intermediate'
        },
        timestamp: now,
        date: {
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          day: now.getDate(),
          hour: now.getHours(),
          week: Math.ceil((now.getDate() + new Date(now.getFullYear(), now.getMonth(), 1).getDay()) / 7)
        }
      },
      {
        organization: organizations[2]._id, // Global Education Corp
        type: 'business',
        category: 'payment',
        action: 'subscription_renewal',
        label: 'monthly_recurring_revenue',
        value: 25000,
        metadata: {
          currency: 'USD',
          plan: 'enterprise',
          billingCycle: 'annual'
        },
        timestamp: now,
        date: {
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          day: now.getDate(),
          hour: now.getHours(),
          week: Math.ceil((now.getDate() + new Date(now.getFullYear(), now.getMonth(), 1).getDay()) / 7)
        }
      }
    ];

    const createdAnalytics = await Analytics.insertMany(analyticsData);
    console.log(`✅ Created ${createdAnalytics.length} analytics records`);
    
    return createdAnalytics;
  } catch (error) {
    console.error('❌ Error seeding analytics:', error.message);
    throw error;
  }
};

const seedSaaSData = async () => {
  try {
    console.log('🚀 Starting SaaS data seeding...');
    
    // Connect to database
    await mongoose.connect(process.env.DATABASE);
    console.log('✅ Connected to database');

    // Seed data
    await seedSubscriptionPlans();
    await seedSampleOrganizations();
    await seedAnalytics();

    console.log('🎉 SaaS data seeding completed successfully!');
    
    // Close connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    
  } catch (error) {
    console.error('❌ Error seeding SaaS data:', error.message);
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
};

// Run seeder if called directly
if (require.main === module) {
  seedSaaSData();
}

module.exports = { seedSaaSData };

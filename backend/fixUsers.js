const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
require('dotenv').config({ path: './config.env' });

async function fixUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.DATABASE, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Delete existing test users
    await User.deleteMany({ email: { $in: ['admin@tata.com', 'instructor@tata.com', 'student@tata.com'] } });
    console.log('🧹 Deleted existing test users');

    // Create new users with proper password hashing
    const testUsers = [
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@tata.com',
        password: 'admin123',
        role: 'admin',
        isEmailVerified: true,
        isActive: true,
        preferences: {
          theme: 'auto',
          notifications: {
            email: true,
            push: true,
            sms: false
          },
          language: 'en'
        }
      },
      {
        firstName: 'John',
        lastName: 'Instructor',
        email: 'instructor@tata.com',
        password: 'instructor123',
        role: 'instructor',
        isEmailVerified: true,
        isActive: true,
        preferences: {
          theme: 'light',
          notifications: {
            email: true,
            push: true,
            sms: false
          },
          language: 'en'
        }
      },
      {
        firstName: 'Sarah',
        lastName: 'Student',
        email: 'student@tata.com',
        password: 'student123',
        role: 'student',
        isEmailVerified: true,
        isActive: true,
        preferences: {
          theme: 'dark',
          notifications: {
            email: true,
            push: true,
            sms: false
          },
          language: 'en'
        }
      }
    ];

    // Create users (password will be hashed by pre-save middleware)
    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Created user: ${userData.email}`);
    }

    console.log('\n🔑 Fixed Login Credentials:');
    console.log('   Admin: admin@tata.com / admin123');
    console.log('   Instructor: instructor@tata.com / instructor123');
    console.log('   Student: student@tata.com / student123');

    // Test login
    console.log('\n🧪 Testing login...');
    const testUser = await User.findOne({ email: 'admin@tata.com' }).select('+password');
    const isPasswordValid = await testUser.comparePassword('admin123');
    console.log('Password test:', isPasswordValid ? '✅ Valid' : '❌ Invalid');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit();
  }
}

fixUsers();

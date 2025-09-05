const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
require('dotenv').config({ path: './config.env' });

async function createTestUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.DATABASE, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Create test users
    const testUsers = [
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@tata.com',
        password: await bcrypt.hash('admin123', 12),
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
        password: await bcrypt.hash('instructor123', 12),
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
        password: await bcrypt.hash('student123', 12),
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

    // Check if users already exist
    for (const userData of testUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        console.log(`👤 User ${userData.email} already exists`);
      } else {
        const user = new User(userData);
        await user.save();
        console.log(`✅ Created user: ${userData.email}`);
      }
    }

    console.log('\n🔑 Test Login Credentials:');
    console.log('   Admin: admin@tata.com / admin123');
    console.log('   Instructor: instructor@tata.com / instructor123');
    console.log('   Student: student@tata.com / student123');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit();
  }
}

createTestUsers();

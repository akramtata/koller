const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
require('dotenv').config({ path: './config.env' });

async function testLogin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.DATABASE, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Test login for admin user
    const email = 'admin@tata.com';
    const password = 'admin123';

    console.log(`\n🔍 Testing login for: ${email}`);

    // Find user with password
    const user = await User.findOne({ email }).select('+password');
    console.log('User found:', user ? 'Yes' : 'No');
    
    if (user) {
      console.log('User details:');
      console.log('- Name:', user.firstName, user.lastName);
      console.log('- Email:', user.email);
      console.log('- Role:', user.role);
      console.log('- Active:', user.isActive);
      console.log('- Password exists:', user.password ? 'Yes' : 'No');
      console.log('- Password length:', user.password ? user.password.length : 'N/A');
      
      // Test password comparison
      const isPasswordValid = await user.comparePassword(password);
      console.log('- Password valid:', isPasswordValid ? 'Yes' : 'No');
      
      if (!isPasswordValid) {
        console.log('\n🔧 Testing password hash...');
        const testHash = await bcrypt.hash(password, 12);
        console.log('- Test hash length:', testHash.length);
        console.log('- Stored hash length:', user.password.length);
        
        const directCompare = await bcrypt.compare(password, user.password);
        console.log('- Direct bcrypt compare:', directCompare ? 'Yes' : 'No');
      }
    } else {
      console.log('❌ User not found');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit();
  }
}

testLogin();

const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config({ path: './config.env' });

async function checkUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.DATABASE, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Check if there are any users
    const userCount = await User.countDocuments();
    console.log(`\n📊 Total Users in Database: ${userCount}`);

    if (userCount > 0) {
      console.log('\n👥 Users Found:');
      const users = await User.find({}, 'firstName lastName email role isActive').limit(10);
      
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.firstName} ${user.lastName}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Active: ${user.isActive ? '✅' : '❌'}`);
        console.log('');
      });

      if (userCount > 10) {
        console.log(`... and ${userCount - 10} more users`);
      }
    } else {
      console.log('\n❌ No users found in database');
      console.log('\n💡 To create users, run: node src/utils/seeder.js');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit();
  }
}

checkUsers();

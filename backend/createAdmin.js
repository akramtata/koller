const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const { sequelize } = require('./src/config/database');

async function createOrUpdateAdmin() {
  await sequelize.authenticate();
  await sequelize.sync();

  const email = 'zantimarka@gmail.com';
  const password = 'tata3329';
  const hashedPassword = await bcrypt.hash(password, 12);

  let user = await User.findOne({ where: { email } });
  if (user) {
    user.password = hashedPassword;
    user.role = 'admin';
    user.isActive = true;
    await user.save();
    console.log('Admin user updated.');
  } else {
    await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email,
      password: hashedPassword,
      role: 'admin',
      isActive: true
    });
    console.log('Admin user created.');
  }
  process.exit();
}

createOrUpdateAdmin(); 
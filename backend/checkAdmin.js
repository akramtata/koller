const User = require('./src/models/User');
const { sequelize } = require('./src/config/database');

async function checkAdmin() {
  await sequelize.authenticate();
  const user = await User.findOne({ where: { email: 'zantimarka@gmail.com' } });
  console.log(user ? user.toJSON() : 'User not found');
  process.exit();
}

checkAdmin(); 
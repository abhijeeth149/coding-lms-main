const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../src/models/User');

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to DB");

  const passwordHash = await bcrypt.hash('admin123', 10);

  await User.create({
    name: 'Admin',
    email: 'admin@ruletrainers.in',
    passwordHash,
    role: 'admin'
  });

  console.log('✅ Admin created successfully (admin@ruletrainers.in / admin123)');
  process.exit();
}

createAdmin();

const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const reactivateUser = async (email) => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log('User not found');
      process.exit(1);
    }

    user.isActive = true;
    await user.save();
    
    console.log(`✅ User ${email} reactivated successfully`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

// รับ email จาก command line
const email = process.argv[2];
if (!email) {
  console.log('Usage: node scripts/reactivate-user.js <email>');
  process.exit(1);
}

reactivateUser(email);
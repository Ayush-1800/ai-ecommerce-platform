const mongoose = require('mongoose');
require('dotenv').config({ path: '../../backend/.env' });

async function up() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-ecommerce');

    console.log('📊 Adding user preferences...');
    const db = mongoose.connection.db;

    await db.collection('users').updateMany(
      { preferences: { $exists: false } },
      { $set: { preferences: {}, purchaseHistory: [] } }
    );

    console.log('✅ User preferences added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding user preferences:', error);
    process.exit(1);
  }
}

async function down() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-ecommerce');

    console.log('📊 Removing user preferences...');
    const db = mongoose.connection.db;

    await db.collection('users').updateMany(
      {},
      { $unset: { preferences: '', purchaseHistory: '' } }
    );

    console.log('✅ User preferences removed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error removing user preferences:', error);
    process.exit(1);
  }
}

const command = process.argv[2];
if (command === 'down') {
  down();
} else {
  up();
}
const mongoose = require('mongoose');
require('dotenv').config({ path: '../../backend/.env' });

async function up() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-ecommerce');

    console.log('📊 Adding new fields to products...');
    const db = mongoose.connection.db;

    await db.collection('products').updateMany(
      { currentPrice: { $exists: false } },
      { $set: { currentPrice: '$basePrice', updatedAt: new Date() } }
    );

    await db.collection('products').updateMany(
      { salesHistory: { $exists: false } },
      { $set: { salesHistory: [], updatedAt: new Date() } }
    );

    await db.collection('products').updateMany(
      { supplierId: { $exists: false } },
      { $set: { supplierId: '', updatedAt: new Date() } }
    );

    console.log('✅ Product fields added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding product fields:', error);
    process.exit(1);
  }
}

async function down() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-ecommerce');

    console.log('📊 Removing added product fields...');
    const db = mongoose.connection.db;

    await db.collection('products').updateMany(
      {},
      { $unset: { salesHistory: '', supplierId: '' } }
    );

    console.log('✅ Product fields removed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error removing product fields:', error);
    process.exit(1);
  }
}

const command = process.argv[2];
if (command === 'down') {
  down();
} else {
  up();
}
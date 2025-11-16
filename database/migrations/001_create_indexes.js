const mongoose = require('mongoose');
require('dotenv').config({ path: '../../backend/.env' });

async function up() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-ecommerce');

    console.log('📊 Creating database indexes...');
    const db = mongoose.connection.db;

    // Users collection indexes
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('users').createIndex({ role: 1 });
    await db.collection('users').createIndex({ createdAt: -1 });
    console.log('✅ Users indexes created');

    // Products collection indexes
    await db.collection('products').createIndex({ category: 1 });
    await db.collection('products').createIndex({ subcategory: 1 });
    await db.collection('products').createIndex({ name: 'text', description: 'text' });
    await db.collection('products').createIndex({ basePrice: 1 });
    await db.collection('products').createIndex({ popularityScore: -1 });
    await db.collection('products').createIndex({ ratingAvg: -1 });
    await db.collection('products').createIndex({ stockQuantity: 1 });
    await db.collection('products').createIndex({ category: 1, subcategory: 1, basePrice: 1 });
    console.log('✅ Products indexes created');

    // Carts collection indexes
    await db.collection('carts').createIndex({ userId: 1 }, { unique: true });
    await db.collection('carts').createIndex({ updatedAt: -1 });
    console.log('✅ Carts indexes created');

    // Orders collection indexes
    await db.collection('orders').createIndex({ userId: 1 });
    await db.collection('orders').createIndex({ status: 1 });
    await db.collection('orders').createIndex({ createdAt: -1 });
    await db.collection('orders').createIndex({ userId: 1, createdAt: -1 });
    console.log('✅ Orders indexes created');

    console.log('🎉 All indexes created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
    process.exit(1);
  }
}

async function down() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-ecommerce');

    console.log('📊 Dropping database indexes...');
    const db = mongoose.connection.db;

    await db.collection('users').dropIndexes();
    await db.collection('products').dropIndexes();
    await db.collection('carts').dropIndexes();
    await db.collection('orders').dropIndexes();

    console.log('✅ All indexes dropped successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error dropping indexes:', error);
    process.exit(1);
  }
}

const command = process.argv[2];
if (command === 'down') {
  down();
} else {
  up();
}
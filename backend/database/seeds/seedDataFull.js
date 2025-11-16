const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Inside container, products.json is mounted in /app/database/seeds/data
const productsJsonPath = '/app/database/seeds/data/products.json';

// Use MONGODB_URI from environment (docker-compose will set it). Fallback to mongo service hostname used in compose.
const mongoUri = process.env.MONGODB_URI || 'mongodb://mongodb:27017/ai-ecommerce';

mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  phone: String,
  address: String,
  createdAt: { type: Date, default: Date.now }
});

const ProductSchema = new mongoose.Schema({}, { strict: false, timestamps: true });

const User = mongoose.model('User', UserSchema);
const Product = mongoose.model('Product', ProductSchema);

const users = [
  { name: 'Admin User', email: 'admin@ecommerce.com', password: 'admin123', role: 'admin' },
  { name: 'Ayush Patil', email: 'ayush@user.com', password: 'user123', role: 'user' },
  { name: 'Satyajit Patil', email: 'satyajit@user.com', password: 'user123', role: 'user' },
  { name: 'Sandesh Lavhate', email: 'sandesh@user.com', password: 'user123', role: 'user' },
  { name: 'Om Shah', email: 'om@test.com', password: 'user123', role: 'user' }
];

async function seedDatabaseFull() {
  try {
    console.log('🌱 Starting FULL database seeding...');

    // Read products.json from repo-level seeds
    if (!fs.existsSync(productsJsonPath)) {
      throw new Error(`products.json not found at ${productsJsonPath}`);
    }

    const raw = fs.readFileSync(productsJsonPath, 'utf8');
    const products = JSON.parse(raw);

    console.log(`🔎 Found ${products.length} products in products.json`);

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('✅ Cleared existing users and products');

    // Hash passwords and insert users
    for (let user of users) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    }
    await User.insertMany(users);
    console.log(`✅ Inserted ${users.length} users`);

    // Normalize products (ensure required numeric fields exist)
    const normalized = products.map(p => {
      return Object.assign({
        supplierId: p.supplierId || '',
        popularityScore: p.popularityScore || 0,
        ratingAvg: p.ratingAvg || 0,
        totalReviews: p.totalReviews || 0,
        weightKg: p.weightKg || 0
      }, p);
    });

    await Product.insertMany(normalized);
    console.log(`✅ Inserted ${normalized.length} products`);

    console.log('🎉 FULL database seeding completed successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('Admin - Email: admin@ecommerce.com, Password: admin123');
    console.log('User - Email: user@test.com, Password: user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding FULL database:', error);
    process.exit(1);
  }
}

seedDatabaseFull();

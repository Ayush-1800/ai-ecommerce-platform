const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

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

const ProductSchema = new mongoose.Schema({
  name: String,
  category: String,
  subcategory: String,
  basePrice: Number,
  currentPrice: Number,
  brand: String,
  description: String,
  image: String,
  stockQuantity: Number,
  reorderLevel: Number,
  popularityScore: Number,
  ratingAvg: Number,
  totalReviews: Number,
  weightKg: Number,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Product = mongoose.model('Product', ProductSchema);

// Keep seed data small and useful; this mirrors the top-level database/seeds content but is local to backend for containerized seeding.
const users = [
  { name: 'Admin User', email: 'admin@ecommerce.com', password: 'admin123', role: 'admin' },
  { name: 'Ayush Patil', email: 'ayush@user.com', password: 'user123', role: 'user' },
  { name: 'Satyajit Patil', email: 'satyajit@user.com', password: 'user123', role: 'user' },
  { name: 'Sandesh Lavhate', email: 'sandesh@user.com', password: 'user123', role: 'user' },
  { name: 'Om Shah', email: 'om@test.com', password: 'user123', role: 'user' }
];

const products = [
  { name: 'Sample Phone', category: 'Electronics', subcategory: 'Smartphones', basePrice: 499.99, currentPrice: 499.99, brand: 'BrandX', description: 'Demo phone', image: '📱', stockQuantity: 50, reorderLevel: 10 },
  { name: 'Sample Headphones', category: 'Electronics', subcategory: 'Audio', basePrice: 99.99, currentPrice: 89.99, brand: 'BrandY', description: 'Demo headphones', image: '🎧', stockQuantity: 120, reorderLevel: 20 }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('✅ Cleared existing users and products');

    for (let user of users) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    }
    await User.insertMany(users);
    console.log(`✅ Inserted ${users.length} users`);

    await Product.insertMany(products);
    console.log(`✅ Inserted ${products.length} products`);

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('Admin - Email: admin@ecommerce.com, Password: admin123');
    console.log('User - Email: user@test.com, Password: user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();

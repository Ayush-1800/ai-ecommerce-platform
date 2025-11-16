const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../../backend/.env' });

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-ecommerce', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Define schemas (simplified versions)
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

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@ecommerce.com',
    password: 'admin123',
    role: 'admin',
    phone: '+1-555-0001',
    address: '123 Admin Street, Tech City'
  },
  {
    "name": "Ayush Patil",
    "email": "ayush@user.com",
    "password": "user123",
    "role": "user",
    "phone": "+1-555-0002",
    "address": "Plot no 4, Kolhapur, MH 416005"
  },
  {
   "name": "Satyajit Patil",
    "email": "satyajit@user.com",
    "password": "user123",
    "role": "user",
    "phone": "+1-555-0003",
    "address": "777, Fulewadi, Kolhapur, MH 416005"
  },
  {
    "name": "Sandesh Lavhate",
    "email": "sandesh@user.com",
    "password": "user123",
    "role": "user",
    "phone": "+1-555-0004",
    "address": "321 Shopper Road, Pune City, PC 54321"
  },
  {
    "name": "Om Shah",
    "email": "om@test.com",
    "password": "user123",
    "role": "user",
    "phone": "+1-555-0005",
    "address": "654 Market Street, Mumbai, MB 67890"
  }
];

const products = [
  // Electronics
  {
    name: 'Samsung Galaxy S23',
    category: 'Electronics',
    subcategory: 'Smartphones',
    basePrice: 799.99,
    currentPrice: 799.99,
    brand: 'Samsung',
    description: 'Latest flagship smartphone with 5G connectivity and advanced camera',
    image: '📱',
    stockQuantity: 45,
    reorderLevel: 10,
    popularityScore: 95,
    ratingAvg: 4.6,
    totalReviews: 2847,
    weightKg: 0.168
  },
  {
    name: 'iPhone 14 Pro',
    category: 'Electronics',
    subcategory: 'Smartphones',
    basePrice: 999.99,
    currentPrice: 999.99,
    brand: 'Apple',
    description: 'Premium iPhone with A16 Bionic chip and ProMotion display',
    image: '📱',
    stockQuantity: 32,
    reorderLevel: 10,
    popularityScore: 98,
    ratingAvg: 4.8,
    totalReviews: 5632,
    weightKg: 0.206
  },
  {
    name: 'Sony WH-1000XM5',
    category: 'Electronics',
    subcategory: 'Audio',
    basePrice: 399.99,
    currentPrice: 379.99,
    brand: 'Sony',
    description: 'Premium noise-canceling wireless headphones',
    image: '🎧',
    stockQuantity: 78,
    reorderLevel: 15,
    popularityScore: 88,
    ratingAvg: 4.7,
    totalReviews: 1923,
    weightKg: 0.25
  },
  {
    name: 'Dell XPS 15',
    category: 'Electronics',
    subcategory: 'Laptops',
    basePrice: 1499.99,
    currentPrice: 1449.99,
    brand: 'Dell',
    description: 'High-performance laptop for professionals',
    image: '💻',
    stockQuantity: 23,
    reorderLevel: 5,
    popularityScore: 82,
    ratingAvg: 4.5,
    totalReviews: 876,
    weightKg: 1.8
  },
  {
    name: 'MacBook Pro 14',
    category: 'Electronics',
    subcategory: 'Laptops',
    basePrice: 1999.99,
    currentPrice: 1999.99,
    brand: 'Apple',
    description: 'M2 Pro chip professional laptop',
    image: '💻',
    stockQuantity: 18,
    reorderLevel: 5,
    popularityScore: 91,
    ratingAvg: 4.9,
    totalReviews: 1456,
    weightKg: 1.6
  },
  
  // Grocery
  {
    name: 'Organic Bananas',
    category: 'Grocery',
    subcategory: 'Fruits',
    basePrice: 0.79,
    currentPrice: 0.69,
    brand: 'Fresh Farms',
    description: 'Fresh organic bananas per lb',
    image: '🍌',
    stockQuantity: 850,
    reorderLevel: 200,
    popularityScore: 94,
    ratingAvg: 4.5,
    totalReviews: 12453,
    weightKg: 0.453
  },
  {
    name: 'Red Apples',
    category: 'Grocery',
    subcategory: 'Fruits',
    basePrice: 1.29,
    currentPrice: 1.29,
    brand: 'Nature\'s Best',
    description: 'Crisp red apples per lb',
    image: '🍎',
    stockQuantity: 720,
    reorderLevel: 150,
    popularityScore: 92,
    ratingAvg: 4.6,
    totalReviews: 9876,
    weightKg: 0.453
  },
  {
    name: 'Organic Milk Gallon',
    category: 'Grocery',
    subcategory: 'Dairy',
    basePrice: 4.99,
    currentPrice: 4.99,
    brand: 'Dairy Fresh',
    description: 'Organic whole milk 1 gallon',
    image: '🥛',
    stockQuantity: 420,
    reorderLevel: 100,
    popularityScore: 93,
    ratingAvg: 4.7,
    totalReviews: 8934,
    weightKg: 3.78
  },
  {
    name: 'Eggs Large Dozen',
    category: 'Grocery',
    subcategory: 'Dairy',
    basePrice: 3.29,
    currentPrice: 3.29,
    brand: 'Farm Fresh',
    description: 'Grade A large eggs 12 count',
    image: '🥚',
    stockQuantity: 890,
    reorderLevel: 200,
    popularityScore: 96,
    ratingAvg: 4.7,
    totalReviews: 11234,
    weightKg: 0.68
  },
  {
    name: 'Whole Wheat Bread',
    category: 'Grocery',
    subcategory: 'Bakery',
    basePrice: 2.99,
    currentPrice: 2.99,
    brand: 'Nature\'s Own',
    description: '100% whole wheat loaf',
    image: '🍞',
    stockQuantity: 670,
    reorderLevel: 150,
    popularityScore: 92,
    ratingAvg: 4.6,
    totalReviews: 8765,
    weightKg: 0.567
  },
  
  // Daily Usage
  {
    name: 'Dish Soap',
    category: 'Daily Usage',
    subcategory: 'Cleaning',
    basePrice: 3.49,
    currentPrice: 3.49,
    brand: 'Dawn',
    description: 'Ultra dishwashing liquid 24oz',
    image: '🧴',
    stockQuantity: 780,
    reorderLevel: 180,
    popularityScore: 92,
    ratingAvg: 4.6,
    totalReviews: 9876,
    weightKg: 0.8
  },
  {
    name: 'Laundry Detergent',
    category: 'Daily Usage',
    subcategory: 'Cleaning',
    basePrice: 11.99,
    currentPrice: 11.99,
    brand: 'Tide',
    description: 'HE laundry detergent 64 loads',
    image: '🧴',
    stockQuantity: 450,
    reorderLevel: 100,
    popularityScore: 94,
    ratingAvg: 4.7,
    totalReviews: 7654,
    weightKg: 3.2
  },
  {
    name: 'Paper Towels',
    category: 'Daily Usage',
    subcategory: 'Paper',
    basePrice: 8.99,
    currentPrice: 8.99,
    brand: 'Bounty',
    description: 'Paper towels 6 mega rolls',
    image: '🧻',
    stockQuantity: 670,
    reorderLevel: 150,
    popularityScore: 93,
    ratingAvg: 4.5,
    totalReviews: 8765,
    weightKg: 2.5
  },
  {
    name: 'Toilet Paper',
    category: 'Daily Usage',
    subcategory: 'Paper',
    basePrice: 12.99,
    currentPrice: 12.99,
    brand: 'Charmin',
    description: 'Ultra soft 12 mega rolls',
    image: '🧻',
    stockQuantity: 890,
    reorderLevel: 200,
    popularityScore: 95,
    ratingAvg: 4.6,
    totalReviews: 11234,
    weightKg: 4.5
  },
  {
    name: 'Shampoo',
    category: 'Daily Usage',
    subcategory: 'Personal Care',
    basePrice: 6.99,
    currentPrice: 6.99,
    brand: 'Pantene',
    description: 'Pro-V shampoo 25.4oz',
    image: '🧴',
    stockQuantity: 560,
    reorderLevel: 120,
    popularityScore: 90,
    ratingAvg: 4.6,
    totalReviews: 7890,
    weightKg: 0.85
  },
  {
    name: 'Toothpaste',
    category: 'Daily Usage',
    subcategory: 'Personal Care',
    basePrice: 3.99,
    currentPrice: 3.99,
    brand: 'Colgate',
    description: 'Total toothpaste 6oz',
    image: '🦷',
    stockQuantity: 890,
    reorderLevel: 200,
    popularityScore: 93,
    ratingAvg: 4.6,
    totalReviews: 9876,
    weightKg: 0.227
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('✅ Cleared existing data');
    
    // Hash passwords and insert users
    for (let user of users) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    }
    
    await User.insertMany(users);
    console.log(`✅ Inserted ${users.length} users`);
    
    // Insert products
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
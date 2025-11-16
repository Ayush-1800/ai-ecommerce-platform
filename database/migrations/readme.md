# ============================================
# FILE: database/migrations/README.md
# ============================================

# Database Migrations

This directory contains database migration scripts for the AI E-Commerce platform.

## Running Migrations

### Run a Migration (Up)
```bash
cd database/migrations
node 001_create_indexes.js
```

### Rollback a Migration (Down)
```bash
node 001_create_indexes.js down
```

## Available Migrations

### 1. 001_create_indexes.js
**Purpose**: Creates database indexes for improved query performance

**Indexes Created**:
- Users: email (unique), role, createdAt
- Products: category, subcategory, text search (name, description), basePrice, popularityScore, ratingAvg, stockQuantity
- Carts: userId (unique), updatedAt
- Orders: userId, status, createdAt, compound (userId + createdAt)

**When to Run**: After initial database setup, before loading data

### 2. 002_add_product_fields.js
**Purpose**: Adds new fields to existing products

**Fields Added**:
- `currentPrice`: Dynamic pricing field
- `salesHistory`: Array to track historical sales
- `supplierId`: Supplier reference

**When to Run**: When upgrading from initial version

### 3. 003_add_user_preferences.js
**Purpose**: Adds preferences and purchase history to users

**Fields Added**:
- `preferences`: Object for user preferences
- `purchaseHistory`: Array of purchased products

**When to Run**: To enable personalization features

## Creating New Migrations

1. Create a new file: `00X_description_name.js`
2. Include both `up()` and `down()` functions
3. Add error handling
4. Test both directions (up and down)
5. Document in this README

### Migration Template
```javascript
const mongoose = require('mongoose');
require('dotenv').config({ path: '../../backend/.env' });

async function up() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📊 Running migration...');
    
    const db = mongoose.connection.db;
    
    // Your migration code here
    
    console.log('✅ Migration completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

async function down() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📊 Rolling back migration...');
    
    const db = mongoose.connection.db;
    
    // Your rollback code here
    
    console.log('✅ Rollback completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Rollback failed:', error);
    process.exit(1);
  }
}

const command = process.argv[2];
if (command === 'down') {
  down();
} else {
  up();
}
```

## Best Practices

1. **Always backup** database before running migrations
2. **Test in development** environment first
3. **Run during low-traffic** periods for production
4. **Keep migrations idempotent** (can run multiple times safely)
5. **Document breaking changes** in this README
6. **Use transactions** when possible for atomic operations
7. **Version control** all migration files

## Migration Order

Run migrations in numerical order:
1. `001_create_indexes.js`
2. `002_add_product_fields.js`
3. `003_add_user_preferences.js`

## Troubleshooting

### Connection Issues
```bash
# Check MongoDB is running
sudo systemctl status mongod

# Test connection
mongosh mongodb://localhost:27017/ai-ecommerce
```

### Permission Errors
```bash
# Ensure MongoDB user has necessary permissions
# Grant database admin role if needed
```

### Index Creation Fails
```bash
# Drop existing indexes if they conflict
node 001_create_indexes.js down
node 001_create_indexes.js
```

## Maintenance

### Check Current Indexes
```javascript
// In MongoDB shell
db.products.getIndexes()
db.users.getIndexes()
```

### View Migration Status
Create a migrations collection to track applied migrations:
```javascript
db.migrations.find()
```

## Support

For issues:
1. Check MongoDB logs
2. Verify .env configuration
3. Ensure Node.js and MongoDB versions are compatible
4. Review error messages in console output
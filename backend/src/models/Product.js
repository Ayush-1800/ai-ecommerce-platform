const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide product name'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please provide category'],
    enum: ['Electronics', 'Grocery', 'Daily Usage']
  },
  subcategory: {
    type: String,
    default: ''
  },
  basePrice: {
    type: Number,
    required: [true, 'Please provide base price'],
    min: 0
  },
  currentPrice: {
    type: Number,
    default: function() {
      return this.basePrice;
    }
  },
  brand: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: '📦'
  },
  stockQuantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  reorderLevel: {
    type: Number,
    default: 10
  },
  supplierId: {
    type: String,
    default: ''
  },
  popularityScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  ratingAvg: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  weightKg: {
    type: Number,
    default: 0
  },
  salesHistory: [{
    date: Date,
    quantity: Number,
    revenue: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
ProductSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Product', ProductSchema);
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminAuth');

// All routes require admin authentication
router.use(protect, adminOnly);

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments();

    // Calculate total revenue
    const orders = await Order.find({ paymentStatus: 'paid' });
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    // Calculate changes (mock data for now)
    const revenueChange = 12.5;
    const ordersChange = 8.3;

    res.json({
      totalProducts,
      totalOrders,
      totalRevenue,
      totalUsers,
      revenueChange,
      ordersChange
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get sales chart data
router.get('/sales-chart', async (req, res) => {
  try {
    // Mock data - in production, calculate from actual orders
    const salesData = [
      { date: '2024-01-01', sales: 1250, orders: 45 },
      { date: '2024-01-02', sales: 1580, orders: 52 },
      { date: '2024-01-03', sales: 1420, orders: 48 },
      { date: '2024-01-04', sales: 1890, orders: 61 },
      { date: '2024-01-05', sales: 2100, orders: 68 },
      { date: '2024-01-06', sales: 2450, orders: 75 },
      { date: '2024-01-07', sales: 2200, orders: 70 }
    ];

    res.json(salesData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get category statistics
router.get('/category-stats', async (req, res) => {
  try {
    const categories = ['Electronics', 'Grocery', 'Daily Usage'];
    const stats = [];

    for (const category of categories) {
      const products = await Product.find({ category });
      const revenue = products.reduce((sum, p) => sum + (p.basePrice * 10), 0); // Mock calculation
      
      stats.push({
        category,
        revenue: Math.round(revenue),
        orders: Math.floor(Math.random() * 100) + 50
      });
    }

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
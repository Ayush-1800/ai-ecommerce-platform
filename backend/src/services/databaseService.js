const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const Cart = require('../models/Cart');

class DatabaseService {
  /**
   * Get all products with optional filtering
   */
  async getProducts(filters = {}) {
    try {
      const query = {};
      
      if (filters.category) {
        query.category = filters.category;
      }
      
      if (filters.subcategory) {
        query.subcategory = filters.subcategory;
      }
      
      if (filters.minPrice || filters.maxPrice) {
        query.basePrice = {};
        if (filters.minPrice) query.basePrice.$gte = Number(filters.minPrice);
        if (filters.maxPrice) query.basePrice.$lte = Number(filters.maxPrice);
      }
      
      if (filters.inStock) {
        query.stockQuantity = { $gt: 0 };
      }
      
      const products = await Product.find(query)
        .sort(filters.sort || { createdAt: -1 })
        .limit(filters.limit || 100);
      
      return products;
    } catch (error) {
      throw new Error(`Error fetching products: ${error.message}`);
    }
  }

  /**
   * Get product by ID
   */
  async getProductById(productId) {
    try {
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }
      return product;
    } catch (error) {
      throw new Error(`Error fetching product: ${error.message}`);
    }
  }

  /**
   * Update product stock
   */
  async updateProductStock(productId, quantity, operation = 'decrease') {
    try {
      const product = await Product.findById(productId);
      
      if (!product) {
        throw new Error('Product not found');
      }
      
      let newQuantity;
      if (operation === 'decrease') {
        newQuantity = product.stockQuantity - quantity;
        if (newQuantity < 0) {
          throw new Error('Insufficient stock');
        }
      } else {
        newQuantity = product.stockQuantity + quantity;
      }
      
      product.stockQuantity = newQuantity;
      await product.save();
      
      return product;
    } catch (error) {
      throw new Error(`Error updating stock: ${error.message}`);
    }
  }

  /**
   * Bulk update product stocks
   */
  async bulkUpdateStock(updates) {
    try {
      const operations = updates.map(update => ({
        updateOne: {
          filter: { _id: update.productId },
          update: { 
            $inc: { stockQuantity: update.operation === 'increase' ? update.quantity : -update.quantity }
          }
        }
      }));
      
      const result = await Product.bulkWrite(operations);
      return result;
    } catch (error) {
      throw new Error(`Error bulk updating stock: ${error.message}`);
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    try {
      const user = await User.findById(userId).select('-password');
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      throw new Error(`Error fetching user: ${error.message}`);
    }
  }

  /**
   * Update user purchase history
   */
  async updateUserPurchaseHistory(userId, productIds) {
    try {
      const user = await User.findById(userId);
      
      if (!user) {
        throw new Error('User not found');
      }
      
      const purchases = productIds.map(productId => ({
        productId,
        purchasedAt: new Date()
      }));
      
      user.purchaseHistory.push(...purchases);
      await user.save();
      
      return user;
    } catch (error) {
      throw new Error(`Error updating purchase history: ${error.message}`);
    }
  }

  /**
   * Get user orders
   */
  async getUserOrders(userId, filters = {}) {
    try {
      const query = { userId };
      
      if (filters.status) {
        query.status = filters.status;
      }
      
      if (filters.startDate) {
        query.createdAt = { $gte: new Date(filters.startDate) };
      }
      
      if (filters.endDate) {
        query.createdAt = { 
          ...query.createdAt, 
          $lte: new Date(filters.endDate) 
        };
      }
      
      const orders = await Order.find(query)
        .sort({ createdAt: -1 })
        .limit(filters.limit || 50);
      
      return orders;
    } catch (error) {
      throw new Error(`Error fetching orders: ${error.message}`);
    }
  }

  /**
   * Get order statistics
   */
  async getOrderStatistics(filters = {}) {
    try {
      const query = {};
      
      if (filters.startDate) {
        query.createdAt = { $gte: new Date(filters.startDate) };
      }
      
      if (filters.endDate) {
        query.createdAt = { 
          ...query.createdAt, 
          $lte: new Date(filters.endDate) 
        };
      }
      
      const orders = await Order.find(query);
      
      const stats = {
        totalOrders: orders.length,
        totalRevenue: orders.reduce((sum, order) => sum + order.totalAmount, 0),
        averageOrderValue: 0,
        ordersByStatus: {},
        ordersByDay: {}
      };
      
      if (orders.length > 0) {
        stats.averageOrderValue = stats.totalRevenue / orders.length;
      }
      
      // Count orders by status
      orders.forEach(order => {
        stats.ordersByStatus[order.status] = 
          (stats.ordersByStatus[order.status] || 0) + 1;
          
        // Group by day
        const day = order.createdAt.toISOString().split('T')[0];
        if (!stats.ordersByDay[day]) {
          stats.ordersByDay[day] = { count: 0, revenue: 0 };
        }
        stats.ordersByDay[day].count++;
        stats.ordersByDay[day].revenue += order.totalAmount;
      });
      
      return stats;
    } catch (error) {
      throw new Error(`Error calculating statistics: ${error.message}`);
    }
  }

  /**
   * Get product statistics
   */
  async getProductStatistics() {
    try {
      const products = await Product.find();
      
      const stats = {
        totalProducts: products.length,
        totalValue: 0,
        lowStockProducts: 0,
        outOfStockProducts: 0,
        byCategory: {}
      };
      
      products.forEach(product => {
        stats.totalValue += product.basePrice * product.stockQuantity;
        
        if (product.stockQuantity === 0) {
          stats.outOfStockProducts++;
        } else if (product.stockQuantity < product.reorderLevel) {
          stats.lowStockProducts++;
        }
        
        // Category breakdown
        if (!stats.byCategory[product.category]) {
          stats.byCategory[product.category] = {
            count: 0,
            totalValue: 0,
            averagePrice: 0,
            totalStock: 0
          };
        }
        
        stats.byCategory[product.category].count++;
        stats.byCategory[product.category].totalValue += 
          product.basePrice * product.stockQuantity;
        stats.byCategory[product.category].totalStock += product.stockQuantity;
      });
      
      // Calculate average prices
      Object.keys(stats.byCategory).forEach(category => {
        const cat = stats.byCategory[category];
        cat.averagePrice = cat.totalValue / cat.count;
      });
      
      return stats;
    } catch (error) {
      throw new Error(`Error calculating product statistics: ${error.message}`);
    }
  }

  /**
   * Get top selling products
   */
  async getTopSellingProducts(limit = 10) {
    try {
      // Using popularity score and reviews as proxy for sales
      const products = await Product.find()
        .sort({ popularityScore: -1, totalReviews: -1 })
        .limit(limit);
      
      return products;
    } catch (error) {
      throw new Error(`Error fetching top products: ${error.message}`);
    }
  }

  /**
   * Get low stock products
   */
  async getLowStockProducts(threshold = null) {
    try {
      const products = await Product.find()
        .where('stockQuantity').gt(0);
      
      const lowStock = products.filter(product => {
        const limit = threshold || product.reorderLevel || 10;
        return product.stockQuantity <= limit;
      });
      
      return lowStock.sort((a, b) => a.stockQuantity - b.stockQuantity);
    } catch (error) {
      throw new Error(`Error fetching low stock products: ${error.message}`);
    }
  }

  /**
   * Search products
   */
  async searchProducts(searchTerm, filters = {}) {
    try {
      const query = {
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } },
          { brand: { $regex: searchTerm, $options: 'i' } }
        ]
      };
      
      if (filters.category) {
        query.category = filters.category;
      }
      
      if (filters.minPrice || filters.maxPrice) {
        query.basePrice = {};
        if (filters.minPrice) query.basePrice.$gte = Number(filters.minPrice);
        if (filters.maxPrice) query.basePrice.$lte = Number(filters.maxPrice);
      }
      
      const products = await Product.find(query)
        .limit(filters.limit || 50)
        .sort({ popularityScore: -1 });
      
      return products;
    } catch (error) {
      throw new Error(`Error searching products: ${error.message}`);
    }
  }

  /**
   * Bulk update products
   */
  async bulkUpdateProducts(updates) {
    try {
      const operations = updates.map(update => ({
        updateOne: {
          filter: { _id: update.productId },
          update: { $set: update.fields }
        }
      }));
      
      const result = await Product.bulkWrite(operations);
      return result;
    } catch (error) {
      throw new Error(`Error bulk updating products: ${error.message}`);
    }
  }

  /**
   * Get cart by user ID
   */
  async getUserCart(userId) {
    try {
      let cart = await Cart.findOne({ userId }).populate('items.productId');
      
      if (!cart) {
        cart = await Cart.create({ userId, items: [] });
      }
      
      return cart;
    } catch (error) {
      throw new Error(`Error fetching cart: ${error.message}`);
    }
  }

  /**
   * Clear old carts (cleanup utility)
   */
  async clearOldCarts(daysOld = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);
      
      const result = await Cart.deleteMany({
        updatedAt: { $lt: cutoffDate },
        items: { $size: 0 }
      });
      
      return result;
    } catch (error) {
      throw new Error(`Error clearing old carts: ${error.message}`);
    }
  }

  /**
   * Get dashboard data
   */
  async getDashboardData() {
    try {
      const [
        productStats,
        orderStats,
        topProducts,
        lowStock,
        userCount
      ] = await Promise.all([
        this.getProductStatistics(),
        this.getOrderStatistics(),
        this.getTopSellingProducts(5),
        this.getLowStockProducts(),
        User.countDocuments()
      ]);
      
      return {
        products: productStats,
        orders: orderStats,
        topProducts,
        lowStockProducts: lowStock.length,
        lowStockItems: lowStock.slice(0, 10),
        totalUsers: userCount
      };
    } catch (error) {
      throw new Error(`Error fetching dashboard data: ${error.message}`);
    }
  }

  /**
   * Get revenue by date range
   */
  async getRevenueByDateRange(startDate, endDate) {
    try {
      const orders = await Order.find({
        createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
        paymentStatus: 'paid'
      });
      
      const revenueByDate = {};
      
      orders.forEach(order => {
        const date = order.createdAt.toISOString().split('T')[0];
        if (!revenueByDate[date]) {
          revenueByDate[date] = 0;
        }
        revenueByDate[date] += order.totalAmount;
      });
      
      return revenueByDate;
    } catch (error) {
      throw new Error(`Error fetching revenue: ${error.message}`);
    }
  }

  /**
   * Get category performance
   */
  async getCategoryPerformance() {
    try {
      const products = await Product.find();
      const orders = await Order.find({ paymentStatus: 'paid' });
      
      const categoryStats = {};
      
      // Initialize categories
      products.forEach(product => {
        if (!categoryStats[product.category]) {
          categoryStats[product.category] = {
            totalProducts: 0,
            totalRevenue: 0,
            totalOrders: 0
          };
        }
        categoryStats[product.category].totalProducts++;
      });
      
      // Calculate revenue per category
      orders.forEach(order => {
        order.items.forEach(item => {
          const product = products.find(p => p._id.toString() === item.productId.toString());
          if (product && categoryStats[product.category]) {
            categoryStats[product.category].totalRevenue += item.price * item.quantity;
            categoryStats[product.category].totalOrders++;
          }
        });
      });
      
      return categoryStats;
    } catch (error) {
      throw new Error(`Error fetching category performance: ${error.message}`);
    }
  }
}

module.exports = new DatabaseService();
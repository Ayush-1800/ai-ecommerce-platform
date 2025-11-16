const axios = require('axios');
const config = require('../config/config');
const Product = require('../models/Product');
const User = require('../models/User');

class MLService {
  // Get product recommendations
  async getRecommendations(userId, limit = 6) {
    try {
      // Try to call ML service
      const response = await axios.post(`${config.mlServices.recommend}/recommend`, {
        userId,
        limit
      }, { timeout: 5000 });

      return response.data.recommendations;
    } catch (error) {
      console.error('ML Recommendation service error:', error.message);
      
      // Fallback: Return popular products
      const products = await Product.find()
        .sort({ popularityScore: -1 })
        .limit(limit);
      
      return products;
    }
  }

  // Calculate dynamic pricing
  async calculateDynamicPrice({ productId, basePrice, demand, inventory, competition }) {
    try {
      // Try to call ML service
      const response = await axios.post(`${config.mlServices.pricing}/calculate`, {
        productId,
        basePrice,
        demand,
        inventory,
        competition
      }, { timeout: 5000 });

      return response.data.dynamicPrice;
    } catch (error) {
      console.error('ML Pricing service error:', error.message);
      
      // Fallback: Simple calculation
      const demandMultiplier = 1 + ((demand - 50) / 100) * 0.3;
      const inventoryMultiplier = inventory < 10 ? 1.2 : inventory > 50 ? 0.9 : 1;
      const competitionMultiplier = 1 - ((competition - 50) / 100) * 0.15;
      
      const dynamicPrice = basePrice * demandMultiplier * inventoryMultiplier * competitionMultiplier;
      
      return Math.round(dynamicPrice * 100) / 100;
    }
  }

  // Predict demand and recommend restocking
  async predictDemand(productId, days = 30) {
    try {
      // Try to call ML service
      const response = await axios.post(`${config.mlServices.forecast}/predict`, {
        productId,
        days
      }, { timeout: 5000 });

      return response.data;
    } catch (error) {
      console.error('ML Forecasting service error:', error.message);
      
      // Fallback: Simple forecast
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // Generate mock chart data
      const chartData = [];
      const today = new Date();
      
      // Historical data (last 7 days)
      for (let i = 7; i >= 1; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        chartData.push({
          date: date.toISOString().split('T')[0],
          historical: Math.floor(Math.random() * 20) + 10,
          forecast: null
        });
      }

      // Forecast data (next 7 days)
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        chartData.push({
          date: date.toISOString().split('T')[0],
          historical: null,
          forecast: Math.floor(Math.random() * 25) + 15
        });
      }

      const avgDemand = 20;
      const predictedDemand = Math.floor(avgDemand * 7);
      const recommendedRestock = Math.floor(predictedDemand * 1.5);

      return {
        predictedDemand,
        recommendedRestock,
        confidence: 0.75 + Math.random() * 0.2,
        chartData
      };
    }
  }

  // Process voice command
  async processVoiceCommand(command) {
    try {
      // Try to call ML service
      const response = await axios.post(`${config.mlServices.voice}/process`, {
        command
      }, { timeout: 5000 });

      return response.data;
    } catch (error) {
      console.error('ML Voice service error:', error.message);
      
      // Fallback: Simple NLP
      const lower = command.toLowerCase();
      
      if (lower.includes('show') && lower.includes('electronics')) {
        return {
          action: 'filter',
          category: 'Electronics',
          message: 'Showing electronics products'
        };
      } else if (lower.includes('show') && lower.includes('grocery')) {
        return {
          action: 'filter',
          category: 'Grocery',
          message: 'Showing grocery items'
        };
      } else if (lower.includes('show') && lower.includes('daily')) {
        return {
          action: 'filter',
          category: 'Daily Usage',
          message: 'Showing daily usage items'
        };
      } else if (lower.includes('search') || lower.includes('find')) {
        const words = lower.split(' ');
        const searchIndex = Math.max(words.indexOf('search'), words.indexOf('find'));
        const query = words.slice(searchIndex + 1).join(' ');
        
        return {
          action: 'search',
          query: query,
          message: `Searching for "${query}"`
        };
      } else if (lower.includes('cart')) {
        return {
          action: 'navigate_cart',
          message: 'Opening your cart'
        };
      } else if (lower.includes('recommend')) {
        return {
          action: 'recommend',
          message: 'Showing personalized recommendations'
        };
      }
      
      return {
        action: 'unknown',
        message: "I didn't understand that. Try saying 'show electronics' or 'search for laptops'"
      };
    }
  }
}

module.exports = new MLService();
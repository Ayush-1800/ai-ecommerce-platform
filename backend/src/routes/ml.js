const express = require('express');
const router = express.Router();
const mlService = require('../services/mlService');

// Recommendation endpoint
router.post('/recommend', async (req, res) => {
  try {
    const { userId, limit } = req.body;
    const recommendations = await mlService.getRecommendations(userId, limit);
    res.json({ recommendations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Dynamic pricing endpoint
router.post('/pricing', async (req, res) => {
  try {
    const { productId, basePrice, demand, inventory, competition } = req.body;
    const dynamicPrice = await mlService.calculateDynamicPrice({
      productId,
      basePrice,
      demand,
      inventory,
      competition
    });
    res.json({ dynamicPrice });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Forecasting endpoint
router.post('/forecast', async (req, res) => {
  try {
    const { productId, days } = req.body;
    const forecast = await mlService.predictDemand(productId, days);
    res.json(forecast);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Voice command endpoint
router.post('/voice', async (req, res) => {
  try {
    const { command } = req.body;
    const result = await mlService.processVoiceCommand(command);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
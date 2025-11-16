const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrder
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.route('/')
  .post(protect, createOrder)
  .get(protect, getOrders);

router.get('/:id', protect, getOrder);

module.exports = router;
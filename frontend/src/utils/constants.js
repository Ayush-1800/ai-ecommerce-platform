// Default to backend port 5001 which is used by docker-compose to avoid macOS reserved port conflicts.
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
export const ML_BASE_URL = process.env.REACT_APP_ML_URL || 'http://localhost:8000';

export const CATEGORIES = {
  ALL: 'All',
  ELECTRONICS: 'Electronics',
  GROCERY: 'Grocery',
  DAILY_USAGE: 'Daily Usage'
};

export const SUBCATEGORIES = {
  Electronics: ['Smartphones', 'Laptops', 'Audio', 'Television', 'Cameras', 'Tablets', 'Accessories', 'Storage'],
  Grocery: ['Fruits', 'Dairy', 'Meat', 'Bakery', 'Pantry', 'Beverages'],
  'Daily Usage': ['Cleaning', 'Paper', 'Personal Care', 'Kitchen', 'Home', 'Pet Care', 'Baby Care', 'Office']
};

export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

export const INTERACTION_TYPES = {
  VIEW: 'view',
  CART: 'cart',
  PURCHASE: 'purchase',
  WISHLIST: 'wishlist'
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled'
};
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Zap, Sparkles, Mic } from 'lucide-react';
import ProductList from './ProductList';
import Recommendations from './Recommendations';
import VoiceAssistant from './VoiceAssistant';
import { CATEGORIES } from '../../utils/constants';

const HomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Welcome to AI-Powered Shopping
            </h1>
            <p className="text-xl mb-8 text-blue-100">
              Experience smart recommendations, dynamic pricing, and voice-enabled shopping
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                <Sparkles className="h-5 w-5" />
                <span>AI Recommendations</span>
              </div>
              <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                <Zap className="h-5 w-5" />
                <span>Dynamic Pricing</span>
              </div>
              <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                <Mic className="h-5 w-5" />
                <span>Voice Assistant</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Shop by Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Link
            to="/category/electronics"
            className="card hover:shadow-xl transition-all transform hover:-translate-y-1"
          >
            <div className="text-center">
              <div className="text-6xl mb-4">💻</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Electronics</h3>
              <p className="text-gray-600">Smartphones, Laptops, Audio & More</p>
            </div>
          </Link>

          <Link
            to="/category/grocery"
            className="card hover:shadow-xl transition-all transform hover:-translate-y-1"
          >
            <div className="text-center">
              <div className="text-6xl mb-4">🛒</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Grocery</h3>
              <p className="text-gray-600">Fresh Produce, Dairy, Meat & Pantry</p>
            </div>
          </Link>

          <Link
            to="/category/daily-usage"
            className="card hover:shadow-xl transition-all transform hover:-translate-y-1"
          >
            <div className="text-center">
              <div className="text-6xl mb-4">🏠</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Daily Usage</h3>
              <p className="text-gray-600">Cleaning, Personal Care & Home</p>
            </div>
          </Link>
        </div>

        {/* Recommendations */}
        <Recommendations />

        {/* Featured Products */}
        <ProductList />
      </div>

      {/* Voice Assistant */}
      <VoiceAssistant />
    </div>
  );
};

export default HomePage;
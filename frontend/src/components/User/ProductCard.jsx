import React, { useState } from 'react';
import { ShoppingCart, Heart, Eye, TrendingUp, AlertCircle } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { formatCurrency, getStockStatus } from '../../utils/helpers';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const stockStatus = getStockStatus(product.stockQuantity || product.stock);
  const hasDiscount = product.currentPrice && product.currentPrice < product.basePrice;
  const discountPercent = hasDiscount
    ? Math.round(((product.basePrice - product.currentPrice) / product.basePrice) * 100)
    : 0;

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      await addToCart(product);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card group relative overflow-hidden">
      {/* Discount Badge */}
      {hasDiscount && (
        <div className="absolute top-2 right-2 z-10 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
          <TrendingUp className="h-3 w-3" />
          <span>{discountPercent}% OFF</span>
        </div>
      )}

      {/* Success Message */}
      {showSuccess && (
        <div className="absolute top-2 left-2 right-2 z-10 bg-green-500 text-white px-3 py-2 rounded-lg text-sm text-center animate-bounce">
          Added to cart!
        </div>
      )}

      {/* Product Image */}
      <div className="relative h-48 bg-gray-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
        <div className="text-6xl">{product.image || '📦'}</div>
        
        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
          <button className="bg-white p-2 rounded-full opacity-0 group-hover:opacity-100 transform scale-0 group-hover:scale-100 transition-all duration-300">
            <Eye className="h-5 w-5 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="space-y-2">
        {/* Category */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500 uppercase tracking-wider">
            {product.category}
          </span>
          <button className="text-gray-400 hover:text-red-500 transition-colors">
            <Heart className="h-5 w-5" />
          </button>
        </div>

        {/* Product Name */}
        <h3 className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>

        {/* Brand */}
        {product.brand && (
          <p className="text-xs text-gray-500">by {product.brand}</p>
        )}

        {/* Rating */}
        {product.ratingAvg && (
          <div className="flex items-center space-x-1">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={`text-sm ${
                    i < Math.floor(product.ratingAvg)
                      ? 'text-yellow-400'
                      : 'text-gray-300'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="text-xs text-gray-500">
              ({product.totalReviews || 0})
            </span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center space-x-2">
          <span className="text-xl font-bold text-gray-900">
            {formatCurrency(product.currentPrice || product.basePrice)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-gray-500 line-through">
              {formatCurrency(product.basePrice)}
            </span>
          )}
        </div>

        {/* Stock Status */}
        <div className="flex items-center space-x-1">
          <AlertCircle className={`h-4 w-4 ${stockStatus.color}`} />
          <span className={`text-sm ${stockStatus.color}`}>
            {stockStatus.status}
          </span>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={loading || product.stockQuantity === 0}
          className="w-full btn-primary flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ShoppingCart className="h-5 w-5" />
          <span>{loading ? 'Adding...' : 'Add to Cart'}</span>
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
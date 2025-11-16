import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, RefreshCw, Save } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

const PricingControl = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [pricingFactors, setPricingFactors] = useState({
    demand: 50,
    inventory: 50,
    competition: 50
  });
  const [calculatedPrice, setCalculatedPrice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      calculateDynamicPrice();
    }
  }, [pricingFactors, selectedProduct]);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
      if (response.data.length > 0) {
        setSelectedProduct(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDynamicPrice = async () => {
    if (!selectedProduct) return;

    try {
      const response = await api.post('/ml/pricing', {
        productId: selectedProduct._id,
        basePrice: selectedProduct.basePrice,
        demand: pricingFactors.demand,
        inventory: selectedProduct.stockQuantity,
        competition: pricingFactors.competition
      });

      setCalculatedPrice(response.data.dynamicPrice);
    } catch (error) {
      console.error('Error calculating price:', error);
    }
  };

  const handleUpdatePrice = async () => {
    if (!selectedProduct || !calculatedPrice) return;

    setUpdating(true);
    try {
      await api.put(`/products/${selectedProduct._id}`, {
        currentPrice: calculatedPrice
      });

      alert('Price updated successfully!');
      fetchProducts();
    } catch (error) {
      console.error('Error updating price:', error);
      alert('Error updating price');
    } finally {
      setUpdating(false);
    }
  };

  const handleFactorChange = (factor, value) => {
    setPricingFactors({
      ...pricingFactors,
      [factor]: value
    });
  };

  const priceChange = selectedProduct && calculatedPrice
    ? ((calculatedPrice - selectedProduct.basePrice) / selectedProduct.basePrice) * 100
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dynamic Pricing Control</h1>
        <p className="text-gray-600 mt-1">AI-powered pricing optimization based on market conditions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Selection */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Select Product</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {products.map((product) => (
                <button
                  key={product._id}
                  onClick={() => setSelectedProduct(product)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedProduct?._id === product._id
                      ? 'bg-blue-100 border-2 border-blue-500'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{product.image || '📦'}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.category}</p>
                      <p className="text-sm font-semibold text-blue-600">
                        {formatCurrency(product.basePrice)}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pricing Controls */}
        <div className="lg:col-span-2 space-y-6">
          {selectedProduct ? (
            <>
              {/* Current Product Info */}
              <div className="card">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="text-6xl">{selectedProduct.image || '📦'}</div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedProduct.name}</h2>
                      <p className="text-gray-600">{selectedProduct.category} • {selectedProduct.brand}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <div>
                          <p className="text-sm text-gray-500">Base Price</p>
                          <p className="text-lg font-semibold">{formatCurrency(selectedProduct.basePrice)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Current Price</p>
                          <p className="text-lg font-semibold text-blue-600">
                            {formatCurrency(selectedProduct.currentPrice || selectedProduct.basePrice)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Stock</p>
                          <p className="text-lg font-semibold">{selectedProduct.stockQuantity}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing Factors */}
              <div className="card">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Adjust Pricing Factors</h3>
                
                <div className="space-y-6">
                  {/* Demand */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm font-medium text-gray-700">
                        Demand Level
                      </label>
                      <span className="text-sm font-semibold text-gray-900">
                        {pricingFactors.demand}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={pricingFactors.demand}
                      onChange={(e) => handleFactorChange('demand', parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Low</span>
                      <span>Medium</span>
                      <span>High</span>
                    </div>
                  </div>

                  {/* Competition */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm font-medium text-gray-700">
                        Competition Intensity
                      </label>
                      <span className="text-sm font-semibold text-gray-900">
                        {pricingFactors.competition}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={pricingFactors.competition}
                      onChange={(e) => handleFactorChange('competition', parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Low</span>
                      <span>Medium</span>
                      <span>High</span>
                    </div>
                  </div>

                  {/* Inventory (Read-only) */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm font-medium text-gray-700">
                        Current Inventory
                      </label>
                      <span className="text-sm font-semibold text-gray-900">
                        {selectedProduct.stockQuantity} units
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-lg relative">
                      <div
                        className="absolute h-full bg-blue-600 rounded-lg"
                        style={{ width: `${Math.min((selectedProduct.stockQuantity / 1000) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Automatically factored into pricing calculation
                    </p>
                  </div>
                </div>

                <button
                  onClick={calculateDynamicPrice}
                  className="w-full btn-secondary mt-6 flex items-center justify-center space-x-2"
                >
                  <RefreshCw className="h-5 w-5" />
                  <span>Recalculate Price</span>
                </button>
              </div>

              {/* Calculated Price */}
              {calculatedPrice && (
                <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">
                        AI-Optimized Price
                      </h3>
                      <div className="flex items-baseline space-x-3">
                        <span className="text-4xl font-bold text-blue-600">
                          {formatCurrency(calculatedPrice)}
                        </span>
                        <div className={`flex items-center space-x-1 ${
                          priceChange >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {priceChange >= 0 ? (
                            <TrendingUp className="h-5 w-5" />
                          ) : (
                            <TrendingDown className="h-5 w-5" />
                          )}
                          <span className="text-lg font-semibold">
                            {Math.abs(priceChange).toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <DollarSign className="h-16 w-16 text-blue-600 opacity-20" />
                  </div>

                  <div className="bg-white rounded-lg p-4 mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Price Analysis</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Base Price:</span>
                        <span className="font-semibold">{formatCurrency(selectedProduct.basePrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Demand Impact:</span>
                        <span className={pricingFactors.demand > 50 ? 'text-green-600' : 'text-red-600'}>
                          {pricingFactors.demand > 50 ? '+' : ''}{((pricingFactors.demand - 50) * 0.3).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Competition Impact:</span>
                        <span className={pricingFactors.competition > 50 ? 'text-red-600' : 'text-green-600'}>
                          {pricingFactors.competition > 50 ? '-' : '+'}{Math.abs((pricingFactors.competition - 50) * 0.15).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Inventory Impact:</span>
                        <span className={selectedProduct.stockQuantity < 10 ? 'text-green-600' : 'text-gray-600'}>
                          {selectedProduct.stockQuantity < 10 ? '+20%' : selectedProduct.stockQuantity > 50 ? '-10%' : '0%'}
                        </span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-semibold">
                        <span className="text-gray-900">Net Change:</span>
                        <span className={priceChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleUpdatePrice}
                    disabled={updating}
                    className="w-full btn-primary flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    <Save className="h-5 w-5" />
                    <span>{updating ? 'Updating...' : 'Apply This Price'}</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="card text-center py-12">
              <DollarSign className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Select a product to start pricing optimization</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PricingControl;
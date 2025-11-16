import React, { useState, useEffect } from 'react';
import { Package, TrendingUp, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

const StockPredictor = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
      if (response.data.length > 0) {
        setSelectedProduct(response.data[0]);
        fetchForecast(response.data[0]._id);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchForecast = async (productId) => {
    setPredicting(true);
    try {
      const response = await api.post('/ml/forecast', {
        productId,
        days: 30
      });
      setForecastData(response.data);
    } catch (error) {
      console.error('Error fetching forecast:', error);
    } finally {
      setPredicting(false);
    }
  };

  const handleProductChange = (product) => {
    setSelectedProduct(product);
    fetchForecast(product._id);
  };

  const getStockAlert = (product) => {
    if (!product) return null;

    const stock = product.stockQuantity;
    if (stock === 0) {
      return { type: 'danger', message: 'Out of Stock', icon: AlertTriangle };
    } else if (stock < 10) {
      return { type: 'warning', message: 'Critical Stock Level', icon: AlertTriangle };
    } else if (stock < 50) {
      return { type: 'info', message: 'Low Stock', icon: TrendingUp };
    }
    return { type: 'success', message: 'Stock Healthy', icon: CheckCircle };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const stockAlert = getStockAlert(selectedProduct);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Predictive Stock Management</h1>
        <p className="text-gray-600 mt-1">AI-powered demand forecasting and restocking recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Product List */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Products</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {products.map((product) => {
                const alert = getStockAlert(product);
                return (
                  <button
                    key={product._id}
                    onClick={() => handleProductChange(product)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedProduct?._id === product._id
                        ? 'bg-blue-100 border-2 border-blue-500'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <div className="text-2xl">{product.image || '📦'}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate text-sm">
                          {product.name}
                        </p>
                        <p className="text-xs text-gray-500">Stock: {product.stockQuantity}</p>
                      </div>
                      {alert && (
                        <alert.icon className={`h-4 w-4 flex-shrink-0 ${
                          alert.type === 'danger' ? 'text-red-500' :
                          alert.type === 'warning' ? 'text-orange-500' :
                          alert.type === 'info' ? 'text-yellow-500' :
                          'text-green-500'
                        }`} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Forecast Details */}
        <div className="lg:col-span-3 space-y-6">
          {selectedProduct ? (
            <>
              {/* Product Header */}
              <div className="card">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-6xl">{selectedProduct.image || '📦'}</div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedProduct.name}</h2>
                      <p className="text-gray-600">{selectedProduct.category} • {selectedProduct.brand}</p>
                      {stockAlert && (
                        <div className={`flex items-center space-x-2 mt-2 ${
                          stockAlert.type === 'danger' ? 'text-red-600' :
                          stockAlert.type === 'warning' ? 'text-orange-600' :
                          stockAlert.type === 'info' ? 'text-yellow-600' :
                          'text-green-600'
                        }`}>
                          <stockAlert.icon className="h-5 w-5" />
                          <span className="font-semibold">{stockAlert.message}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => fetchForecast(selectedProduct._id)}
                    disabled={predicting}
                    className="btn-secondary flex items-center space-x-2"
                  >
                    <RefreshCw className={`h-5 w-5 ${predicting ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {/* Current Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="card">
                  <p className="text-sm text-gray-600 mb-1">Current Stock</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedProduct.stockQuantity}</p>
                </div>
                <div className="card">
                  <p className="text-sm text-gray-600 mb-1">Reorder Level</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedProduct.reorderLevel || 10}</p>
                </div>
                <div className="card">
                  <p className="text-sm text-gray-600 mb-1">Unit Price</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(selectedProduct.basePrice)}
                  </p>
                </div>
                <div className="card">
                  <p className="text-sm text-gray-600 mb-1">Total Value</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(selectedProduct.basePrice * selectedProduct.stockQuantity)}
                  </p>
                </div>
              </div>

              {/* Forecast Chart */}
              {predicting ? (
                <div className="card flex items-center justify-center h-96">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Calculating forecast...</p>
                  </div>
                </div>
              ) : forecastData ? (
                <>
                  <div className="card">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">30-Day Demand Forecast</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={forecastData.chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="historical"
                          stroke="#9ca3af"
                          strokeWidth={2}
                          name="Historical Sales"
                        />
                        <Line
                          type="monotone"
                          dataKey="forecast"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          name="Forecasted Demand"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Recommendations */}
                  <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      Restocking Recommendations
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-white rounded-lg p-4">
                        <p className="text-sm text-gray-600 mb-1">Predicted Demand</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {forecastData.predictedDemand} units
                        </p>
                        <p className="text-xs text-gray-500 mt-1">Next 7 days</p>
                      </div>

                      <div className="bg-white rounded-lg p-4">
                        <p className="text-sm text-gray-600 mb-1">Recommended Restock</p>
                        <p className="text-2xl font-bold text-green-600">
                          {forecastData.recommendedRestock} units
                        </p>
                        <p className="text-xs text-gray-500 mt-1">Includes safety stock</p>
                      </div>

                      <div className="bg-white rounded-lg p-4">
                        <p className="text-sm text-gray-600 mb-1">Confidence Level</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {(forecastData.confidence * 100).toFixed(0)}%
                        </p>
                        <p className="text-xs text-gray-500 mt-1">Prediction accuracy</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg p-4 mb-4">
                      <h4 className="font-semibold text-gray-900 mb-2">Analysis</h4>
                      <ul className="space-y-2 text-sm text-gray-700">
                        <li className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>
                            Based on historical sales data and current trends
                          </span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>
                            Factors in seasonal patterns and market demand
                          </span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>
                            Includes safety stock buffer to prevent stockouts
                          </span>
                        </li>
                        {selectedProduct.stockQuantity < forecastData.predictedDemand && (
                          <li className="flex items-start space-x-2">
                            <AlertTriangle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                            <span className="font-semibold text-orange-600">
                              Urgent: Current stock insufficient for predicted demand
                            </span>
                          </li>
                        )}
                      </ul>
                    </div>

                    <button className="w-full btn-primary flex items-center justify-center space-x-2">
                      <Package className="h-5 w-5" />
                      <span>Create Purchase Order ({forecastData.recommendedRestock} units)</span>
                    </button>
                  </div>
                </>
              ) : null}
            </>
          ) : (
            <div className="card text-center py-12">
              <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Select a product to view forecast</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StockPredictor;
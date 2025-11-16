import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp } from 'lucide-react';
import ProductCard from './ProductCard';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchRecommendations();
  }, [user]);

  const fetchRecommendations = async () => {
    try {
      const response = await api.post('/ml/recommend', {
        userId: user?._id || 'anonymous',
        limit: 6
      });
      setRecommendations(response.data.recommendations || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      // Fallback to popular products
      fetchPopularProducts();
    } finally {
      setLoading(false);
    }
  };

  const fetchPopularProducts = async () => {
    try {
      const response = await api.get('/products?sort=popularity&limit=6');
      setRecommendations(response.data);
    } catch (error) {
      console.error('Error fetching popular products:', error);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card h-64 bg-gray-200"></div>
          ))}
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <div className="mb-12">
      <div className="flex items-center space-x-3 mb-6">
        <Sparkles className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">
          {user ? 'Recommended For You' : 'Popular Products'}
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendations.map((product) => (
          <ProductCard key={product._id || product.id} product={product} />
        ))}
      </div>

      {user && (
        <p className="text-sm text-gray-500 mt-4 text-center">
          💡 These recommendations are powered by AI based on your browsing history
        </p>
      )}
    </div>
  );
};

export default Recommendations;
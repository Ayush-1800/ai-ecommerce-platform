// FILE: frontend/src/components/Admin/Analytics.jsx
import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Calendar,
  Download,
  Filter
} from 'lucide-react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

const Analytics = () => {
  const [dateRange, setDateRange] = useState('7days');
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState({
    overview: {
      totalRevenue: 0,
      totalOrders: 0,
      totalCustomers: 0,
      averageOrderValue: 0,
      revenueChange: 0,
      ordersChange: 0,
      customersChange: 0,
      aovChange: 0
    },
    salesTrend: [],
    categoryBreakdown: [],
    topProducts: [],
    customerSegments: [],
    revenueByCategory: [],
    orderStatus: []
  });

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // In production, these would be real API calls
      // For now, we'll use mock data with realistic patterns
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData = generateMockAnalyticsData(dateRange);
      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMockAnalyticsData = (range) => {
    const days = range === '7days' ? 7 : range === '30days' ? 30 : range === '90days' ? 90 : 365;
    
    // Generate sales trend data
    const salesTrend = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      salesTrend.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: Math.floor(Math.random() * 5000) + 2000,
        orders: Math.floor(Math.random() * 50) + 20,
        customers: Math.floor(Math.random() * 40) + 15
      });
    }

    return {
      overview: {
        totalRevenue: 125430.50,
        totalOrders: 1847,
        totalCustomers: 892,
        averageOrderValue: 67.89,
        revenueChange: 12.5,
        ordersChange: 8.3,
        customersChange: 15.7,
        aovChange: -3.2
      },
      salesTrend,
      categoryBreakdown: [
        { name: 'Electronics', value: 45230, orders: 523, percentage: 36 },
        { name: 'Grocery', value: 52100, orders: 1024, percentage: 42 },
        { name: 'Daily Usage', value: 28100, orders: 300, percentage: 22 }
      ],
      topProducts: [
        { name: 'iPhone 14 Pro', sales: 145, revenue: 144998.55, category: 'Electronics' },
        { name: 'MacBook Pro 14', sales: 78, revenue: 155999.22, category: 'Electronics' },
        { name: 'Organic Bananas', sales: 2340, revenue: 1614.60, category: 'Grocery' },
        { name: 'Eggs Large Dozen', sales: 1890, revenue: 6217.10, category: 'Grocery' },
        { name: 'Toilet Paper', sales: 567, revenue: 7365.33, category: 'Daily Usage' }
      ],
      customerSegments: [
        { segment: 'New Customers', count: 245, percentage: 27.5, avgSpend: 45.30 },
        { segment: 'Returning', count: 423, percentage: 47.4, avgSpend: 72.50 },
        { segment: 'VIP', count: 224, percentage: 25.1, avgSpend: 156.80 }
      ],
      revenueByCategory: [
        { category: 'Electronics', revenue: 45230, growth: 15.2 },
        { category: 'Grocery', revenue: 52100, growth: 8.7 },
        { category: 'Daily Usage', revenue: 28100, growth: 12.1 }
      ],
      orderStatus: [
        { status: 'Delivered', count: 1245, percentage: 67.4 },
        { status: 'Shipped', count: 312, percentage: 16.9 },
        { status: 'Processing', count: 189, percentage: 10.2 },
        { status: 'Pending', count: 101, percentage: 5.5 }
      ]
    };
  };

  const exportData = () => {
    // Convert analytics data to CSV
    const csv = convertToCSV(analyticsData);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics_${dateRange}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const convertToCSV = (data) => {
    let csv = 'Analytics Report\n\n';
    
    // Overview
    csv += 'Overview\n';
    csv += 'Metric,Value,Change\n';
    csv += `Total Revenue,${data.overview.totalRevenue},${data.overview.revenueChange}%\n`;
    csv += `Total Orders,${data.overview.totalOrders},${data.overview.ordersChange}%\n`;
    csv += `Total Customers,${data.overview.totalCustomers},${data.overview.customersChange}%\n`;
    csv += `Average Order Value,${data.overview.averageOrderValue},${data.overview.aovChange}%\n\n`;
    
    // Top Products
    csv += 'Top Products\n';
    csv += 'Product,Sales,Revenue,Category\n';
    data.topProducts.forEach(p => {
      csv += `${p.name},${p.sales},${p.revenue},${p.category}\n`;
    });
    
    return csv;
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const MetricCard = ({ title, value, change, icon: Icon, prefix = '', suffix = '' }) => (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600">{title}</span>
        <div className="bg-blue-100 p-2 rounded-lg">
          <Icon className="h-5 w-5 text-blue-600" />
        </div>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-3xl font-bold text-gray-900">
            {prefix}{typeof value === 'number' && !prefix ? value.toLocaleString() : value}{suffix}
          </p>
          {change !== undefined && (
            <div className={`flex items-center space-x-1 mt-2 text-sm ${
              change >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {change >= 0 ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
              <span>{Math.abs(change)}% vs last period</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Comprehensive business insights and metrics</p>
        </div>
        
        <div className="flex space-x-3">
          {/* Date Range Filter */}
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="input-field flex items-center space-x-2"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="365days">Last Year</option>
          </select>
          
          {/* Export Button */}
          <button
            onClick={exportData}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download className="h-5 w-5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="Total Revenue"
          value={formatCurrency(analyticsData.overview.totalRevenue)}
          change={analyticsData.overview.revenueChange}
          icon={DollarSign}
        />
        <MetricCard
          title="Total Orders"
          value={analyticsData.overview.totalOrders}
          change={analyticsData.overview.ordersChange}
          icon={ShoppingCart}
        />
        <MetricCard
          title="Total Customers"
          value={analyticsData.overview.totalCustomers}
          change={analyticsData.overview.customersChange}
          icon={Users}
        />
        <MetricCard
          title="Avg Order Value"
          value={formatCurrency(analyticsData.overview.averageOrderValue)}
          change={analyticsData.overview.aovChange}
          icon={Package}
        />
      </div>

      {/* Sales Trend Chart */}
      <div className="card mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Sales Trend</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={analyticsData.salesTrend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="revenue"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.3}
              name="Revenue ($)"
            />
            <Area
              yAxisId="right"
              type="monotone"
              dataKey="orders"
              stroke="#10b981"
              fill="#10b981"
              fillOpacity={0.3}
              name="Orders"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Category Performance & Order Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Category Breakdown */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Revenue by Category</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analyticsData.categoryBreakdown}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name} ${percentage}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {analyticsData.categoryBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value)} />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Category Details */}
          <div className="mt-4 space-y-2">
            {analyticsData.categoryBreakdown.map((cat, index) => (
              <div key={cat.name} className="flex items-center justify-between py-2 border-b">
                <div className="flex items-center space-x-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></div>
                  <span className="font-medium text-gray-900">{cat.name}</span>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatCurrency(cat.value)}</p>
                  <p className="text-sm text-gray-500">{cat.orders} orders</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Order Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.orderStatus}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#3b82f6" name="Orders" />
            </BarChart>
          </ResponsiveContainer>
          
          {/* Status Details */}
          <div className="mt-4 space-y-2">
            {analyticsData.orderStatus.map((status) => (
              <div key={status.status} className="flex items-center justify-between py-2">
                <span className="text-gray-700">{status.status}</span>
                <div className="flex items-center space-x-3">
                  <span className="font-semibold text-gray-900">{status.count}</span>
                  <span className="text-sm text-gray-500">({status.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products Table */}
      <div className="card mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Top Selling Products</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sales
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Revenue
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {analyticsData.topProducts.map((product, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    {product.sales.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-gray-900">
                    {formatCurrency(product.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Segments */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Customer Segments</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {analyticsData.customerSegments.map((segment) => (
            <div key={segment.segment} className="border rounded-lg p-6 hover:shadow-lg transition-shadow">
              <h3 className="font-semibold text-gray-900 mb-2">{segment.segment}</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Customers</span>
                  <span className="font-semibold text-gray-900">{segment.count}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Percentage</span>
                  <span className="font-semibold text-gray-900">{segment.percentage}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Avg Spend</span>
                  <span className="font-semibold text-green-600">
                    {formatCurrency(segment.avgSpend)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
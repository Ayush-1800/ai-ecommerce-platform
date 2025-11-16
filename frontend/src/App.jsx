import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { setNavigator } from './navigation';

// Components
import Header from './components/Common/Header';
import Footer from './components/Common/Footer';
import Loading from './components/Common/Loading';

// Auth
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';

// User
import HomePage from './components/User/HomePage';
import ProductList from './components/User/ProductList';
import Cart from './components/User/Cart';
import Checkout from './components/User/Checkout';
import Orders from './components/User/Orders';

// Admin
import Dashboard from './components/Admin/Dashboard';
import ProductManager from './components/Admin/ProductManager';
import PricingControl from './components/Admin/PricingControl';
import StockPredictor from './components/Admin/StockPredictor';
import Analytics from './components/Admin/Analytics';

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Public Route Component (redirect if logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (user) {
    // Redirect based on role
    if (user.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
};

// Layout Components
const UserLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

const AdminLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1">{children}</main>
    </div>
  );
};

const AuthLayout = ({ children }) => {
  return <div className="min-h-screen">{children}</div>;
};

// 404 Not Found Page
const NotFound = () => {
  const { user } = useAuth();
  
  return (
    <UserLayout>
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center px-4">
          <h1 className="text-9xl font-bold text-blue-600 mb-4">404</h1>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Page Not Found</h2>
          <p className="text-xl text-gray-600 mb-8">
            Oops! The page you're looking for doesn't exist.
          </p>
          <div className="space-x-4">
            <a href="/" className="btn-primary inline-block">
              Go Home
            </a>
            {user && user.role === 'admin' && (
              <a href="/admin/dashboard" className="btn-secondary inline-block">
                Admin Dashboard
              </a>
            )}
          </div>
        </div>
      </div>
    </UserLayout>
  );
};

// Binds react-router navigate into a global helper so non-component modules can navigate
const NavigatorBinder = () => {
  const navigate = useNavigate();
  React.useEffect(() => {
    setNavigator((path, options) => navigate(path, options));
  }, [navigate]);
  return null;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <NavigatorBinder />
          <Routes>
            {/* Auth Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <AuthLayout>
                    <Login />
                  </AuthLayout>
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <AuthLayout>
                    <Register />
                  </AuthLayout>
                </PublicRoute>
              }
            />

            {/* User Routes */}
            <Route
              path="/"
              element={
                <UserLayout>
                  <HomePage />
                </UserLayout>
              }
            />
            <Route
              path="/products"
              element={
                <UserLayout>
                  <ProductList />
                </UserLayout>
              }
            />
            <Route
              path="/category/:category"
              element={
                <UserLayout>
                  <ProductList />
                </UserLayout>
              }
            />
            <Route
              path="/search"
              element={
                <UserLayout>
                  <ProductList />
                </UserLayout>
              }
            />
            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <UserLayout>
                    <Cart />
                  </UserLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <UserLayout>
                    <Checkout />
                  </UserLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <UserLayout>
                    <Orders />
                  </UserLayout>
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout>
                    <Dashboard />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout>
                    <ProductManager />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pricing"
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout>
                    <PricingControl />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/forecast"
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout>
                    <StockPredictor />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout>
                    <Analytics />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />

            {/* 404 Route - Must be last */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
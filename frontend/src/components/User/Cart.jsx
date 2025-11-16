import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, clearCart, getTotal, loading } = useCart();
  const [processingOrder, setProcessingOrder] = useState(false);
  const navigate = useNavigate();

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    await updateQuantity(productId, newQuantity);
  };

  const handleCheckout = async () => {
    setProcessingOrder(true);
    try {
      // Implement checkout logic
      navigate('/checkout');
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setProcessingOrder(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <ShoppingBag className="h-24 w-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some products to get started!</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const subtotal = getTotal();
  const tax = subtotal * 0.1; // 10% tax
  const shipping = subtotal > 50 ? 0 : 5.99;
  const total = subtotal + tax + shipping;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate('/')}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="h-5 w-5" />
        <span>Continue Shopping</span>
      </button>

      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div key={item.productId} className="card flex items-center space-x-4">
              <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center text-4xl flex-shrink-0">
                {item.image || '📦'}
              </div>

              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                <p className="text-blue-600 font-semibold mt-1">
                  {formatCurrency(item.price)}
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                  disabled={loading}
                  className="p-1 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-semibold">{item.quantity}</span>
                <button
                  onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                  disabled={loading}
                  className="p-1 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="text-right">
                <p className="font-bold text-gray-900">
                  {formatCurrency(item.price * item.quantity)}
                </p>
                <button
                  onClick={() => removeFromCart(item.productId)}
                  disabled={loading}
                  className="text-red-600 hover:text-red-700 mt-2 flex items-center space-x-1 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="text-sm">Remove</span>
                </button>
              </div>
            </div>
          ))}

          <button
            onClick={clearCart}
            disabled={loading}
            className="btn-danger w-full disabled:opacity-50"
          >
            Clear Cart
          </button>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-24">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax (10%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-green-600">
                  Add {formatCurrency(50 - subtotal)} more for free shipping!
                </p>
              )}
            </div>

            <div className="border-t pt-3 mb-6">
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={processingOrder}
              className="w-full btn-primary py-3 text-lg disabled:opacity-50"
            >
              {processingOrder ? 'Processing...' : 'Proceed to Checkout'}
            </button>

            <div className="mt-4 text-center text-sm text-gray-500">
              <p>Secure checkout</p>
              <p className="mt-1">🔒 SSL encrypted</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
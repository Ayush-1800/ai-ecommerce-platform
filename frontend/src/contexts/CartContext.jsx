import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadCart();
    } else {
      loadLocalCart();
    }
  }, [user]);

  const loadCart = async () => {
    try {
      const response = await api.get('/cart');
      setCart(response.data.items || []);
    } catch (error) {
      console.error('Error loading cart:', error);
      loadLocalCart();
    }
  };

  const loadLocalCart = () => {
    const localCart = localStorage.getItem('cart');
    if (localCart) {
      setCart(JSON.parse(localCart));
    }
  };

  const saveLocalCart = (cartItems) => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  };

  const addToCart = async (product, quantity = 1) => {
    setLoading(true);
    try {
      const existingItem = cart.find(item => item.productId === product._id);
      let newCart;

      if (existingItem) {
        newCart = cart.map(item =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        newCart = [...cart, {
          productId: product._id,
          name: product.name,
          price: product.currentPrice || product.basePrice,
          quantity,
          image: product.image
        }];
      }

      if (user) {
        await api.post('/cart/add', {
          productId: product._id,
          quantity
        });
      } else {
        saveLocalCart(newCart);
      }

      setCart(newCart);
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    setLoading(true);
    try {
      if (quantity <= 0) {
        await removeFromCart(productId);
        return;
      }

      const newCart = cart.map(item =>
        item.productId === productId
          ? { ...item, quantity }
          : item
      );

      if (user) {
        await api.put('/cart/update', { productId, quantity });
      } else {
        saveLocalCart(newCart);
      }

      setCart(newCart);
    } catch (error) {
      console.error('Error updating cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    setLoading(true);
    try {
      const newCart = cart.filter(item => item.productId !== productId);

      if (user) {
        await api.delete(`/cart/remove/${productId}`);
      } else {
        saveLocalCart(newCart);
      }

      setCart(newCart);
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      if (user) {
        await api.delete('/cart/clear');
      } else {
        saveLocalCart([]);
      }

      setCart([]);
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getItemCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getTotal,
        getItemCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};
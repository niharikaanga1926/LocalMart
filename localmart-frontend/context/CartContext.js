'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], totalAmount: 0 });

  useEffect(() => {
    if (user?.role === 'buyer') {
      // Fetch cart from backend when buyer logs in
      api.get('/cart')
        .then(({ data }) => setCart(data))
        .catch(() => setCart({ items: [], totalAmount: 0 }));
    } else {
      // Clear cart in UI when logged out or vendor
      setCart({ items: [], totalAmount: 0 });
    }
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    const { data } = await api.post('/cart/add', { productId, quantity });
    setCart(data);
  };

  const removeFromCart = async (productId) => {
    const { data } = await api.delete('/cart/remove/' + productId);
    setCart(data);
  };

  const clearCart = async () => {
    await api.delete('/cart/clear');
    setCart({ items: [], totalAmount: 0 });
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

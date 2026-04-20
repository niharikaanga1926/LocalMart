'use client';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useState } from 'react';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const [dark, setDark] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const toggleDark = () => {
    setDark(!dark);
    document.documentElement.classList.toggle('dark');
  };

  const cartCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  return (
    <>
      <nav className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-green-600">LocalMart</Link>

          <div className="flex items-center gap-3">
            <button onClick={toggleDark} className="text-gray-500 hover:text-gray-800 dark:text-gray-400">
              {dark ? '☀️' : '🌙'}
            </button>

            {user ? (
              <>
                {user.role === 'buyer' && (
                  <>
                    <button onClick={() => setCartOpen(true)}
                      className="relative text-gray-600 dark:text-gray-300 hover:text-green-500 text-sm">
                      🛒 Cart
                      {cartCount > 0 && (
                        <span className="absolute -top-1 -right-2 bg-green-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center leading-none">
                          {cartCount}
                        </span>
                      )}
                    </button>
                    <Link href="/buyer/orders" className="text-gray-600 dark:text-gray-300 hover:text-green-500 text-sm">Orders</Link>
                  </>
                )}
                {user.role === 'vendor' && (
                  <>
                    <Link href="/vendor/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-green-500 text-sm">Dashboard</Link>
                    <Link href="/vendor/products" className="text-gray-600 dark:text-gray-300 hover:text-green-500 text-sm">Products</Link>
                    <Link href="/vendor/orders" className="text-gray-600 dark:text-gray-300 hover:text-green-500 text-sm">Orders</Link>
                  </>
                )}
                <button onClick={logout} className="bg-red-50 text-red-500 px-3 py-1 rounded-lg text-sm hover:bg-red-100">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-600 hover:text-green-500 text-sm">Login</Link>
                <Link href="/register" className="bg-green-500 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-green-600">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {user?.role === 'buyer' && (
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      )}
    </>
  );
}

'use client';
import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { useSocket } from '../../../hooks/useSocket';

const STATUS_COLORS = {
  pending: 'bg-amber-100 text-amber-700',
  accepted: 'bg-blue-100 text-blue-700',
  rejected: 'bg-red-100 text-red-700',
  preparing: 'bg-purple-100 text-purple-700',
  out_for_delivery: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
};

export default function BuyerOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Listen for real-time status updates
  useSocket(user, (orderId, status) => {
    setOrders(prev =>
      prev.map(o => o._id === orderId ? { ...o, status } : o)
    );
  });

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (user) {
      api.get('/orders/my')
        .then(({ data }) => setOrders(data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user, authLoading]);

  if (loading) return (
    <div className="max-w-2xl mx-auto p-4 space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-28 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />
      ))}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📦</p>
          <p>No orders yet. Start shopping!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Order #{order._id.slice(-6).toUpperCase()}</p>
                  <p className="font-semibold">{order.vendor?.storeName || 'Store'}</p>
                  <p className="text-sm text-gray-500">{order.items.length} item(s) · ₹{order.totalAmount}</p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="border-t dark:border-gray-700 pt-3 space-y-1">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300">{item.name} × {item.quantity}</span>
                    <span className="text-gray-500">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex justify-between items-center text-xs text-gray-400">
                <span>📍 {order.deliveryAddress}</span>
                <span>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
              </div>

              {order.paymentStatus === 'paid' && (
                <p className="text-xs text-green-600 mt-1">✅ Payment confirmed</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

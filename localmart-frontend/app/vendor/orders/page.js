'use client';
import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from 'next/navigation';

const STATUS_COLORS = {
  pending: 'bg-amber-100 text-amber-700',
  accepted: 'bg-blue-100 text-blue-700',
  rejected: 'bg-red-100 text-red-700',
  preparing: 'bg-purple-100 text-purple-700',
  out_for_delivery: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
};

const NEXT_STATUSES = ['accepted', 'preparing', 'out_for_delivery', 'delivered', 'rejected'];

export default function VendorOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!authLoading && user?.role !== 'vendor') { router.push('/'); return; }
    if (user) {
      api.get('/orders/vendor')
        .then(({ data }) => setOrders(data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user, authLoading]);

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
    } catch (e) { alert('Failed to update status'); }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  if (loading) return <div className="max-w-3xl mx-auto p-4 animate-pulse">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">All Orders</h1>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
        {['all', 'pending', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors
              ${filter === s ? 'bg-green-500 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'}`}>
            {s.replace(/_/g, ' ')}
            {s === 'pending' && orders.filter(o => o.status === 'pending').length > 0 && (
              <span className="ml-1 bg-red-500 text-white rounded-full px-1.5">{orders.filter(o => o.status === 'pending').length}</span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📋</p>
          <p>No orders in this category.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(order => (
            <div key={order._id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-xs text-gray-400">#{order._id.slice(-6).toUpperCase()}</p>
                  <p className="font-semibold">{order.buyer?.name}</p>
                  <p className="text-sm text-gray-500">{order.buyer?.phone}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
                    {order.status.replace(/_/g, ' ')}
                  </span>
                  <p className="text-green-600 font-bold mt-1">₹{order.totalAmount}</p>
                </div>
              </div>

              <div className="border-t dark:border-gray-700 py-2 space-y-0.5">
                {order.items.map((item, i) => (
                  <p key={i} className="text-sm text-gray-600 dark:text-gray-300">
                    {item.name} × {item.quantity} — ₹{item.price * item.quantity}
                  </p>
                ))}
              </div>

              <p className="text-xs text-gray-400 mt-1">📍 {order.deliveryAddress}</p>
              {order.notes && <p className="text-xs text-gray-500 mt-0.5">📝 {order.notes}</p>}

              {/* Status action buttons */}
              {order.status !== 'delivered' && order.status !== 'rejected' && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {NEXT_STATUSES.filter(s => s !== order.status).map(s => (
                    <button key={s} onClick={() => updateStatus(order._id, s)}
                      className={`text-xs px-3 py-1.5 rounded-lg transition-colors
                        ${s === 'rejected'
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100'}`}>
                      → {s.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              )}

              <p className="text-xs text-gray-400 mt-2">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

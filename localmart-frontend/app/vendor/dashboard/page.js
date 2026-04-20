'use client';
import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { useSocket } from '../../../hooks/useSocket';

export default function VendorDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ total: 0, revenue: 0, pending: 0 });
  useSocket(user); // subscribes to real-time updates

  useEffect(() => {
    api.get('/orders/vendor').then(({ data }) => {
      setOrders(data);
      setStats({
        total: data.length,
        revenue: data.filter(o => o.paymentStatus === 'paid').reduce((s, o) => s + o.totalAmount, 0),
        pending: data.filter(o => o.status === 'pending').length
      });
    });
  }, []);

  const updateStatus = async (orderId, status) => {
    await api.patch(`/orders/${orderId}/status`, { status });
    setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Dashboard — {user?.storeName}</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Orders', value: stats.total, color: 'blue' },
          { label: 'Pending', value: stats.pending, color: 'amber' },
          { label: 'Revenue', value: `₹${stats.revenue}`, color: 'green' }
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-2xl p-4 text-center shadow-sm">
            <p className="text-gray-500 text-sm">{s.label}</p>
            <p className={`text-2xl font-bold text-${s.color}-600`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {orders.map(order => (
          <div key={order._id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold">{order.buyer?.name}</p>
                <p className="text-sm text-gray-500">₹{order.totalAmount} · {order.items.length} item(s)</p>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">{order.status}</span>
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              {['accepted','preparing','out_for_delivery','delivered'].map(s => (
                <button key={s} onClick={() => updateStatus(order._id, s)}
                  className="text-xs px-3 py-1 rounded-lg bg-green-50 dark:bg-green-900 text-green-700 dark:text-green-300 hover:bg-green-100">
                  {s.replace(/_/g,' ')}
                </button>
              ))}
              <button onClick={() => updateStatus(order._id, 'rejected')}
                className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100">Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
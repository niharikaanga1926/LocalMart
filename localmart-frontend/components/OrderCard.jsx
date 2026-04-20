'use client';

const STATUS_COLORS = {
  pending: 'bg-amber-100 text-amber-700',
  accepted: 'bg-blue-100 text-blue-700',
  rejected: 'bg-red-100 text-red-700',
  preparing: 'bg-purple-100 text-purple-700',
  out_for_delivery: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
};

export default function OrderCard({ order }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-xs text-gray-400">#{order._id?.slice(-6).toUpperCase()}</p>
          <p className="font-semibold">{order.vendor?.storeName || order.buyer?.name || 'Order'}</p>
          <p className="text-sm text-gray-500">{order.items?.length} item(s) · ₹{order.totalAmount}</p>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
          {order.status?.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="border-t dark:border-gray-700 pt-2 space-y-0.5">
        {order.items?.map((item, i) => (
          <div key={i} className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-300">{item.name} × {item.quantity}</span>
            <span className="text-gray-500">₹{item.price * item.quantity}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-400 mt-2">📍 {order.deliveryAddress}</p>
      {order.paymentStatus === 'paid' && (
        <p className="text-xs text-green-600 mt-1">✅ Paid</p>
      )}
      <p className="text-xs text-gray-400 mt-1">
        {order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : ''}
      </p>
    </div>
  );
}

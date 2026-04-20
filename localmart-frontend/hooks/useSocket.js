'use client';
import { useEffect } from 'react';
import { io } from 'socket.io-client';

let socket;

export function useSocket(user, onOrderStatusUpdate) {
  useEffect(() => {
    if (!user) return;

    // Fix: strip /api from the URL to get base server URL
    const serverUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');

    socket = io(serverUrl, {
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      socket.emit('join_room', { userId: user.id || user._id, role: user.role });
    });

    // Vendor: new order notification
    socket.on('new_order', ({ orderId, totalAmount }) => {
      // Use browser notification or console as fallback (react-hot-toast is optional)
      if (typeof window !== 'undefined') {
        console.log(`New order received! ₹${totalAmount}`);
        // If react-hot-toast is installed, it will be used in components directly
      }
    });

    // Buyer: order status change
    socket.on('order_status_update', ({ orderId, status }) => {
      if (onOrderStatusUpdate) onOrderStatusUpdate(orderId, status);
    });

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, [user]);
}

'use client';
import { useCart } from '../context/CartContext';

export default function CartDrawer({ open, onClose }) {
  const { cart, removeFromCart } = useCart();

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-80 max-w-full bg-white dark:bg-gray-900 z-50 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h2 className="font-bold text-lg">Your Cart</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl">×</button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.items.length === 0 ? (
            <p className="text-center text-gray-400 mt-12">Your cart is empty</p>
          ) : (
            cart.items.map(item => (
              <div key={item.product?._id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <div>
                  <p className="font-medium text-sm">{item.product?.name}</p>
                  <p className="text-xs text-gray-500">₹{item.price} × {item.quantity}</p>
                </div>
                <button onClick={() => removeFromCart(item.product?._id)}
                  className="text-red-400 hover:text-red-600 text-xs">Remove</button>
              </div>
            ))
          )}
        </div>
        {cart.items.length > 0 && (
          <div className="p-4 border-t dark:border-gray-700">
            <div className="flex justify-between font-bold mb-3">
              <span>Total</span>
              <span className="text-green-600">₹{cart.totalAmount}</span>
            </div>
            <button
              onClick={() => { onClose(); window.location.href = '/buyer/cart'; }}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-medium transition-colors">
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
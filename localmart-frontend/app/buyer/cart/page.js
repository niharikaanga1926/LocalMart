'use client';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../utils/api';
import Script from 'next/script';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { cart, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const handleCheckout = async () => {
    try {
      // Step 1: Create Razorpay order
      const { data: rzpOrder } = await api.post('/payment/create-order', { amount: cart.totalAmount });

      // Step 2: Open Razorpay checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: rzpOrder.amount, currency: 'INR',
        order_id: rzpOrder.orderId,
        name: 'LocalMart',
        description: 'Order Payment',
        prefill: { name: user.name, email: user.email },
        theme: { color: '#22c55e' },
        handler: async (response) => {
          // Step 3: Verify payment on backend
          const { data: verification } = await api.post('/payment/verify', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          if (verification.verified) {
            // Step 4: Place order
            await api.post('/orders', {
              vendorId: cart.items[0]?.product?.vendor,
              deliveryAddress: user.address || 'Home',
              paymentId: verification.paymentId,
              razorpayOrderId: verification.orderId,
            });
            router.push('/buyer/orders');
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <div className="max-w-2xl mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Your Cart</h1>
        {cart.items.map(item => (
          <div key={item.product?._id} className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl p-3 mb-2">
            <div>
              <p className="font-medium">{item.product?.name}</p>
              <p className="text-sm text-gray-500">₹{item.price} x {item.quantity}</p>
            </div>
            <button onClick={() => removeFromCart(item.product?._id)} className="text-red-400 text-sm">Remove</button>
          </div>
        ))}
        <div className="border-t pt-4 mt-4 flex justify-between">
          <span className="font-bold text-lg">Total: ₹{cart.totalAmount}</span>
          <button onClick={handleCheckout} className="bg-green-500 text-white px-6 py-2 rounded-xl hover:bg-green-600">
            Pay with Razorpay
          </button>
        </div>
      </div>
    </>
  );
}
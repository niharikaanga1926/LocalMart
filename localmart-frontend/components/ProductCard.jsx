'use client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [imgError, setImgError] = useState(false);

  const handleAddToCart = async () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    if (user.role === 'vendor') {
      setErrMsg('Vendors cannot add to cart');
      setTimeout(() => setErrMsg(''), 2000);
      return;
    }
    setAdding(true);
    setErrMsg('');
    try {
      await addToCart(product._id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (e) {
      const msg = e?.response?.data?.message || 'Failed to add to cart';
      setErrMsg(msg);
      setTimeout(() => setErrMsg(''), 3000);
    } finally {
      setAdding(false);
    }
  };

  const imgSrc =
    !imgError && product.images?.[0]
      ? product.images[0]
      : 'https://placehold.co/400x400/e8f5e9/2e7d32?text=' + encodeURIComponent(product.name || 'Product');

  const ratings = product.ratings || { average: 0, count: 0 };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-700">
      <div className="relative h-40 w-full bg-gray-100 dark:bg-gray-700">
        <img
          src={imgSrc}
          alt={product.name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
        <span className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full capitalize">
          {product.category}
        </span>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm truncate">{product.name}</h3>
        <p className="text-xs text-gray-400 truncate">{product.vendor?.storeName}</p>
        <div className="flex items-center justify-between mt-2">
          <span className="font-bold text-green-600">&#8377;{product.price}/{product.unit}</span>
          {user?.role !== 'vendor' && (
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className={`text-white text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50
                ${added ? 'bg-green-700' : 'bg-green-500 hover:bg-green-600'}`}
            >
              {adding ? 'Adding...' : added ? '✓ Added!' : '+ Cart'}
            </button>
          )}
        </div>
        {errMsg && (
          <p className="text-xs text-red-500 mt-1">{errMsg}</p>
        )}
        {added && (
          <p className="text-xs text-green-600 mt-1">&#10003; Added to cart!</p>
        )}
        {ratings.count > 0 && (
          <p className="text-xs text-amber-500 mt-1">
            &#9733; {ratings.average.toFixed(1)} ({ratings.count})
          </p>
        )}
      </div>
    </div>
  );
}
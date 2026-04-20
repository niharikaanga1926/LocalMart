'use client';
import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from 'next/navigation';

const CATEGORIES = ['grocery', 'vegetables', 'fruits', 'dairy', 'homemade', 'bakery', 'other'];
const UNITS = ['kg', 'litre', 'piece', 'dozen', 'gram', 'pack'];

const emptyForm = { name: '', description: '', price: '', category: 'grocery', stock: '', unit: 'kg', tags: '' };

export default function VendorProductsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!authLoading && user?.role !== 'vendor') { router.push('/'); return; }
    if (user) fetchProducts();
  }, [user, authLoading]);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products', { params: { limit: 100 } });
      setProducts(data.products.filter(p => p.vendor?._id === user._id || p.vendor === user._id));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach(f => fd.append('images', f));

      if (editId) {
        await api.put('/products/' + editId, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setShowForm(false);
      setForm(emptyForm);
      setFiles([]);
      setEditId(null);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p) => {
    setForm({ name: p.name, description: p.description || '', price: p.price, category: p.category, stock: p.stock, unit: p.unit, tags: p.tags?.join(',') || '' });
    setEditId(p._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await api.delete('/products/' + id);
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch (e) { alert('Delete failed'); }
  };

  const toggleAvailability = async (p) => {
    try {
      await api.put('/products/' + p._id, { isAvailable: !p.isAvailable });
      setProducts(prev => prev.map(pr => pr._id === p._id ? { ...pr, isAvailable: !pr.isAvailable } : pr));
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="max-w-4xl mx-auto p-4 animate-pulse">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Products</h1>
        <button onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm); }}
          className="bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-600">
          + Add Product
        </button>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold text-lg mb-4">{editId ? 'Edit Product' : 'New Product'}</h2>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <input required placeholder="Product name" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm" />
              </div>
              <input required type="number" min="0" step="0.01" placeholder="Price (₹)" value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })}
                className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm" />
              <input required type="number" min="0" placeholder="Stock quantity" value={form.stock}
                onChange={e => setForm({ ...form, stock: e.target.value })}
                className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm" />
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}
                className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm">
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
              <div className="col-span-2">
                <textarea placeholder="Description (optional)" value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm resize-none" />
              </div>
              <div className="col-span-2">
                <input placeholder="Tags (comma separated, e.g. fresh,organic)" value={form.tags}
                  onChange={e => setForm({ ...form, tags: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm text-gray-500 mb-1">Images (max 5, 5MB each)</label>
                <input type="file" accept="image/*" multiple
                  onChange={e => setFiles(Array.from(e.target.files).slice(0, 5))}
                  className="text-sm" />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={saving}
                className="bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white px-5 py-2 rounded-xl text-sm font-medium">
                {saving ? 'Saving...' : editId ? 'Update' : 'Add Product'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); }}
                className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-5 py-2 rounded-xl text-sm">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {products.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🏪</p>
          <p>No products yet. Add your first product!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {products.map(p => (
            <div key={p._id} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="relative h-36 w-full bg-gray-100 dark:bg-gray-700">
                <img
                  src={p.images?.[0] || 'https://placehold.co/400x300/e8f5e9/2e7d32?text=' + encodeURIComponent(p.name)}
                  alt={p.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://placehold.co/400x300/e8f5e9/2e7d32?text=No+Image'; }}
                />
                <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full ${p.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {p.isAvailable ? 'Live' : 'Hidden'}
                </span>
              </div>
              <div className="p-3">
                <p className="font-semibold text-sm truncate">{p.name}</p>
                <p className="text-green-600 font-bold text-sm">&#8377;{p.price}/{p.unit}</p>
                <p className="text-xs text-gray-400">Stock: {p.stock}</p>
                <div className="flex gap-1.5 mt-2">
                  <button onClick={() => handleEdit(p)}
                    className="flex-1 text-xs py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 hover:bg-blue-100">
                    Edit
                  </button>
                  <button onClick={() => toggleAvailability(p)}
                    className="flex-1 text-xs py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 hover:bg-amber-100">
                    {p.isAvailable ? 'Hide' : 'Show'}
                  </button>
                  <button onClick={() => handleDelete(p._id)}
                    className="flex-1 text-xs py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100">
                    Del
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

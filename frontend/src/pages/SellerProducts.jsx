import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import SellerLayout from '../components/SellerLayout';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const SellerProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const r = await axios.get(`${API}/api/seller/products`, { headers: { Authorization: `Bearer ${token}` } });
      setProducts(r.data);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/api/seller/products/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Product deleted');
      fetchProducts();
    } catch { toast.error('Failed to delete product'); }
  };

  const firstImage = (p) => {
    if (p.images && typeof p.images === 'string') return p.images.split(',')[0].trim();
    return p.imageUrl || '';
  };

  return (
    <SellerLayout>
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Product List</h2>

      {loading ? (
        <p className="text-gray-500 text-sm">Loading…</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600 w-12">#</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Product</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Category</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">MRP</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Offer</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Stock</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No products yet</td></tr>
              ) : products.map((p, i) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={firstImage(p)}
                        alt={p.name}
                        className="w-10 h-10 object-cover rounded border border-gray-200"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                      <span className="font-medium text-gray-800">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.category?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-800">₹{parseFloat(p.price).toFixed(2)}</td>
                  <td className="px-4 py-3 text-green-600">
                    {p.offerPrice ? `₹${parseFloat(p.offerPrice).toFixed(2)}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.stock > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-red-500 hover:text-red-700 text-xs border border-red-200 px-2 py-1 rounded hover:bg-red-50 transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SellerLayout>
  );
};

export default SellerProducts;

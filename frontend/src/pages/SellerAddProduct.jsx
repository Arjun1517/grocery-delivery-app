import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import SellerLayout from '../components/SellerLayout';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const emptyForm = {
  name: '',
  description: '',
  categoryId: '',
  price: '',
  offerPrice: '',
  stock: '',
  images: ['', '', '', ''],   // 4 image URL slots
};

const SellerAddProduct = () => {
  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get(`${API}/api/seller/categories`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setCategories(r.data))
      .catch(() => toast.error('Could not load categories'));
  }, []);

  const setImage = (index, value) => {
    const imgs = [...form.images];
    imgs[index] = value;
    setForm({ ...form, images: imgs });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Product name required');
    if (!form.categoryId)  return toast.error('Select a category');
    if (!form.price)       return toast.error('Product price required');

    const imagesCsv = form.images.filter(u => u.trim()).join(',');

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      await axios.post(`${API}/api/seller/products`, {
        name:        form.name,
        description: form.description,
        price:       parseFloat(form.price),
        offerPrice:  form.offerPrice ? parseFloat(form.offerPrice) : null,
        stock:       parseInt(form.stock) || 0,
        images:      imagesCsv,
        imageUrl:    form.images.find(u => u.trim()) || '',   // legacy field = first image
        category:    { id: parseInt(form.categoryId) },
      }, { headers: { Authorization: `Bearer ${token}` } });

      toast.success('Product added!');
      setForm(emptyForm);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SellerLayout>
      <div className="max-w-2xl">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Add Product</h2>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">

          {/* ── 4 Image Upload Boxes ── */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
            <div className="grid grid-cols-4 gap-3">
              {form.images.map((url, i) => (
                <div key={i} className="flex flex-col gap-1">
                  {/* Preview or dashed upload box */}
                  <label className="cursor-pointer">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg h-24 flex flex-col items-center justify-center gap-1 hover:border-green-400 transition overflow-hidden bg-gray-50">
                      {url.trim() ? (
                        <img src={url} alt="" className="w-full h-full object-cover" onError={(e) => e.target.style.display='none'} />
                      ) : (
                        <>
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/>
                          </svg>
                          <span className="text-xs text-gray-400">Upload</span>
                        </>
                      )}
                    </div>
                  </label>
                  {/* URL input */}
                  <input
                    type="url"
                    placeholder="Image URL"
                    value={url}
                    onChange={(e) => setImage(i, e.target.value)}
                    className="w-full text-xs px-2 py-1.5 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-green-400"
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1">Paste image URLs — up to 4 images per product</p>
          </div>

          {/* Product Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
            <input
              type="text"
              placeholder="Type here"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Description</label>
            <textarea
              placeholder="Type here"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
            >
              <option value="">Select Category</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Product Price + Offer Price side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Price (MRP)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Offer Price</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={form.offerPrice}
                onChange={(e) => setForm({ ...form, offerPrice: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <p className="text-xs text-gray-400 mt-0.5">Leave 0 for no discount</p>
            </div>
          </div>

          {/* Stock */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-2.5 rounded-lg font-semibold text-sm tracking-wide transition"
          >
            {loading ? 'Adding…' : 'ADD'}
          </button>
        </form>
      </div>
    </SellerLayout>
  );
};

export default SellerAddProduct;

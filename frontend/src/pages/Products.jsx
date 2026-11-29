import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { productsAPI, categoriesAPI } from '../api/products';
import ProductCard from '../components/ProductCard';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

const Products = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') ? parseInt(searchParams.get('category')) : null
  );

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { fetchProducts(); }, [searchQuery, selectedCategory]);

  const fetchCategories = async () => {
    try {
      const data = await categoriesAPI.getAllCategories();
      setCategories(data || []);
    } catch (e) {
      console.error('Error loading categories:', e);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = searchQuery
        ? await productsAPI.searchProducts(searchQuery)
        : selectedCategory
          ? await productsAPI.getProductsByCategory(selectedCategory)
          : await productsAPI.getAllProducts();
      setProducts(data || []);
    } catch (e) {
      setError('Failed to load products.');
      console.error(e);
    }
    setLoading(false);
  };

  const handleSearch = (q) => {
    setSearchQuery(q);
    setSelectedCategory(null);
  };

  const handleCategory = (id) => {
    setSelectedCategory(prev => prev === id ? null : id);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar user={user} onLogout={() => { logout(); navigate('/login'); }} onSearch={handleSearch} searchValue={searchQuery} />

      {/* Category pills */}
      <div className="border-b border-gray-100 bg-white sticky top-16 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => { setSelectedCategory(null); setSearchQuery(''); }}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition ${
              !selectedCategory && !searchQuery ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          {categories.map(c => (
            <button key={c.id} onClick={() => handleCategory(c.id)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition ${
                selectedCategory === c.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {searchQuery && (
          <p className="text-sm text-gray-500 mb-4">
            Results for "<strong className="text-gray-800">{searchQuery}</strong>"
            &nbsp;<button onClick={() => handleSearch('')} className="text-primary hover:underline text-xs">Clear</button>
          </p>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-4xl mb-3">📦</p>
            <p className="text-gray-500 text-sm">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 lg:grid-cols-5">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Products;

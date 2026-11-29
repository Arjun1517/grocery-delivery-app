import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { productsAPI, categoriesAPI } from '../api/products';
import { aiAPI } from '../api/ai';
import ProductCard from '../components/ProductCard';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

const CATEGORY_ICONS = {
  'Fruits & Vegetables': 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=200&q=80',
  'Dairy & Eggs': 'https://images.unsplash.com/photo-1587003392-56646214b3b7?w=200&q=80',
  'Snacks & Beverages': 'https://images.unsplash.com/photo-1599599810694-b5ac4dd94837?w=200&q=80',
  'Bakery & Bread': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200&q=80',
  'Meat & Seafood': 'https://images.unsplash.com/photo-1555939594-58d7cb561af1?w=200&q=80',
  'Grains & Rice': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&q=80',
  'Spices & Condiments': 'https://images.unsplash.com/photo-1596040024215-c8e5dc0da4a4?w=200&q=80',
  'Frozen Foods': 'https://images.unsplash.com/photo-1584599810694-c7c76be47a4e?w=200&q=80',
};

const CATEGORY_COLORS = [
  'from-orange-400 to-orange-600',
  'from-blue-400 to-blue-600',
  'from-purple-400 to-purple-600',
  'from-pink-400 to-pink-600',
  'from-red-400 to-red-600',
  'from-yellow-400 to-yellow-600',
  'from-green-400 to-green-600',
  'from-indigo-400 to-indigo-600',
];

const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [cats, all] = await Promise.all([
          categoriesAPI.getAllCategories(),
          productsAPI.getAllProducts(),
        ]);
        setCategories(cats || []);
        setTrending(all.filter(p => p.stock > 0).slice(0, 8));
        const sorted = [...all].sort((a, b) => (b.stock || 0) - (a.stock || 0));
        setBestSellers(sorted.slice(0, 6));
      } catch (e) {
        console.error('Error loading home:', e);
      }
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar user={user} onLogout={() => { logout(); navigate('/login'); }} />

      {/* Hero Banner */}
      <section className="relative bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute w-96 h-96 bg-white rounded-full -top-20 -right-20"></div>
          <div className="absolute w-72 h-72 bg-white rounded-full bottom-10 -left-10"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
                Fresh Groceries <span className="text-yellow-200">Delivered</span> to Your Door
              </h1>
              <p className="text-lg text-green-50 mb-8 leading-relaxed">
                Get fresh, organic groceries from your neighborhood stores delivered within 30 minutes
              </p>
              
              <div className="flex gap-4 flex-wrap">
                <Link to="/products"
                  className="bg-white text-green-600 font-bold px-8 py-4 rounded-xl hover:bg-gray-50 transition shadow-lg hover:shadow-xl text-lg">
                  Shop Now
                </Link>
                <button onClick={() => toast.success('Welcome!')}
                  className="bg-white/20 border-2 border-white text-white font-bold px-8 py-4 rounded-xl hover:bg-white/30 transition text-lg">
                  Download App
                </button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 mt-12 text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <span>30 Min Delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>100% Fresh</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>24/7 Support</span>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="hidden md:block">
              <img
                src="https://images.unsplash.com/photo-1543168256-418811576931?w=600&q=90"
                alt="Fresh groceries"
                className="w-full h-auto rounded-3xl shadow-2xl transform -rotate-3 hover:rotate-0 transition-transform duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <h2 className="text-4xl font-bold text-gray-900 mb-2">Shop by Category</h2>
            <p className="text-gray-500 text-lg">Browse your favorite groceries</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {categories.slice(0, 8).map((cat, i) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className={`group bg-gradient-to-br ${CATEGORY_COLORS[i % CATEGORY_COLORS.length]} rounded-2xl overflow-hidden hover:shadow-2xl hover:scale-110 transition-all duration-300 cursor-pointer relative h-40`}
              >
                <img 
                  src={CATEGORY_ICONS[cat.name] || 'https://via.placeholder.com/200?text=Category'} 
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition flex items-end">
                  <div className="p-4 w-full text-white">
                    <p className="text-sm font-bold">{cat.name}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h2 className="text-4xl font-bold text-gray-900">Trending Now</h2>
              <p className="text-gray-500 mt-2">Hot deals this week</p>
            </div>
            <Link to="/products" className="text-green-600 hover:text-green-700 font-bold text-lg">View All →</Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {trending.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-green-50 to-emerald-50">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <h2 className="text-4xl font-bold text-gray-900">Best Sellers</h2>
            <p className="text-gray-500 mt-2">Customer favorites</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {bestSellers.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl p-12 text-white text-center shadow-2xl">
          <h2 className="text-4xl font-bold mb-3">Get Fresh Deals</h2>
          <p className="text-green-100 mb-8 text-lg">Subscribe to our newsletter for exclusive offers and new products</p>
          
          <div className="flex gap-3 max-w-md mx-auto flex-col sm:flex-row">
            <input
              type="email"
              placeholder="your@email.com"
              className="flex-1 px-5 py-3 rounded-xl text-gray-900 font-medium focus:outline-none focus:ring-4 focus:ring-yellow-300"
            />
            <button
              onClick={() => toast.success('✓ Subscribed!')}
              className="bg-white text-green-600 font-bold px-8 py-3 rounded-xl hover:bg-gray-50 transition whitespace-nowrap text-lg shadow-lg"
            >
              Subscribe
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
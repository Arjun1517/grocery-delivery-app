import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { productsAPI } from '../api/products';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

/* ── Helpers ── */
const Stars = ({ rating = 4, count = 0, large = false }) => (
  <div className="flex items-center gap-1.5">
    <div className={`flex text-yellow-400 ${large ? 'text-lg' : 'text-sm'}`}>
      {[1,2,3,4,5].map(n => <span key={n}>{n <= Math.round(rating) ? '★' : '☆'}</span>)}
    </div>
    <span className={`text-gray-500 ${large ? 'text-sm' : 'text-xs'}`}>({count})</span>
  </div>
);

/* Generate 3-5 bullet points from the product description text */
const makeBullets = (description, name) => {
  if (description) {
    // If description already has bullet separators, split on them
    const parts = description.split(/[.;\n]+/).map(s => s.trim()).filter(s => s.length > 3);
    if (parts.length >= 2) return parts.slice(0, 5);
  }
  // Fallback generic bullets
  return [
    `Premium quality ${name?.toLowerCase() || 'product'}`,
    'Farm fresh and naturally sourced',
    'No artificial preservatives or additives',
    'Rich in essential nutrients',
    'Ideal for everyday use',
  ];
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cart, addToCart } = useCart();

  const [product, setProduct]       = useState(null);
  const [related, setRelated]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [mainImg, setMainImg]       = useState(0);
  const [adding, setAdding]         = useState(false);
  const [quantity, setQuantity]     = useState(1);

  useEffect(() => {
    setLoading(true);
    setMainImg(0);
    setQuantity(1);
    productsAPI.getProductById(id)
      .then(async (p) => {
        setProduct(p);
        // load related products (same category)
        if (p.categoryId) {
          try {
            const rel = await productsAPI.getProductsByCategory(p.categoryId);
            setRelated(rel.filter(r => r.id !== p.id).slice(0, 4));
          } catch { /* silent */ }
        }
      })
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const handleAddToCart = async () => {
    if (!product || product.stock === 0 || adding) return;
    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      toast.success(`${product.name} added to cart`);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to add to cart');
    } finally { setAdding(false); }
  };

  const handleBuyNow = async () => {
    if (!product || product.stock === 0 || adding) return;
    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      navigate('/checkout');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to add to cart');
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Product not found</p>
          <Link to="/products" className="text-green-600 text-sm hover:underline">← Back to Products</Link>
        </div>
      </div>
    );
  }

  // Parse image list
  const images = (() => {
    if (product.images && typeof product.images === 'string') {
      const list = product.images.split(',').map(s => s.trim()).filter(Boolean);
      if (list.length) return list;
    }
    if (product.imageUrl) return [product.imageUrl];
    return ['https://placehold.co/600x500?text=No+Image'];
  })();

  const mrp        = parseFloat(product.price || 0);
  const offer      = product.offerPrice ? parseFloat(product.offerPrice) : null;
  const hasDiscount = offer && offer < mrp;
  const displayPrice = hasDiscount ? offer : mrp;
  const bullets    = makeBullets(product.description, product.name);
  const rating     = product.rating || 4;
  const reviewCount = product.reviewCount || 0;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* ── Navbar (shared) ── */}
      <Navbar
        user={user}
        cart={cart}
        onLogout={handleLogout}
      />

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* ── Breadcrumb ── */}
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-8">
          <Link to="/products" className="hover:text-green-600 transition">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-green-600 transition">Products</Link>
          <span>/</span>
          <Link
            to="/products"
            onClick={() => {/* could filter by category */}}
            className="hover:text-green-600 transition text-green-600"
          >
            {product.categoryName || product.category?.name || 'Category'}
          </Link>
          <span>/</span>
          <span className="text-green-600 font-medium truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* ── Product Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* LEFT: Thumbnail strip + main image */}
          <div className="flex gap-3">
            {/* Thumbnail strip — only show when > 1 image */}
            {images.length > 1 && (
              <div className="flex flex-col gap-2 w-16 shrink-0">
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setMainImg(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition
                      ${mainImg === i ? 'border-green-500' : 'border-gray-200 hover:border-gray-400'}`}
                  >
                    <img src={src} alt="" className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = 'https://placehold.co/64?text=img'; }} />
                  </button>
                ))}
              </div>
            )}
            {/* Main image */}
            <div className="flex-1 rounded-2xl overflow-hidden bg-gray-50 border border-gray-200">
              <img
                src={images[mainImg]}
                alt={product.name}
                className="w-full h-[420px] object-cover"
                onError={(e) => { e.target.src = 'https://placehold.co/600x420?text=No+Image'; }}
              />
            </div>
          </div>

          {/* RIGHT: Product info */}
          <div className="flex flex-col gap-4">
            {/* Name */}
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">{product.name}</h1>

            {/* Rating */}
            <Stars rating={rating} count={reviewCount} large />

            {/* Price block */}
            <div className="bg-gray-50 rounded-xl p-4 inline-flex flex-col gap-1">
              {hasDiscount && (
                <span className="text-sm text-gray-400">
                  MRP: <span className="line-through">₹{mrp.toFixed(2)}</span>
                </span>
              )}
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-900">₹{displayPrice.toFixed(2)}</span>
                {!hasDiscount && (
                  <span className="text-sm text-gray-400">MRP</span>
                )}
              </div>
              <span className="text-xs text-gray-400">(inclusive of all taxes)</span>
            </div>

            {/* Quantity picker */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 font-medium">Qty:</span>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition text-gray-600 font-bold"
                >−</button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock || 99, q + 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition text-gray-600 font-bold"
                >+</button>
              </div>
              <span className="text-xs text-gray-400">{product.stock} in stock</span>
            </div>

            {/* About Product */}
            <div>
              <h3 className="text-base font-semibold text-gray-800 mb-2">About Product</h3>
              <ul className="space-y-1.5">
                {bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-green-500 mt-0.5 shrink-0">•</span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-3 mt-2">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0 || adding}
                className="flex-1 py-3 px-5 border-2 border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:border-green-500 hover:text-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {adding ? 'Adding…' : 'Add to Cart'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0 || adding}
                className="flex-1 py-3 px-5 bg-green-600 hover:bg-green-700 rounded-xl text-sm font-semibold text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>

            {product.stock === 0 && (
              <p className="text-red-500 text-sm font-medium">Currently out of stock</p>
            )}
          </div>
        </div>

        {/* ── Related Products ── */}
        {related.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-xl font-bold text-gray-900">Related Products</h2>
              <div className="h-0.5 flex-1 bg-gray-100" />
              <div className="w-12 h-0.5 bg-green-500" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default ProductDetail;

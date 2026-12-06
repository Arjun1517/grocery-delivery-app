import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart, updateQuantity, removeFromCart, cart } = useCart();
  const [loading, setLoading] = useState(false);

  if (!product) return null;

  const cartItem = cart?.items?.find(item => item.productId === product.id);
  const quantity = cartItem?.quantity || 0;

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (product.stock <= 0) {
      toast.error('Out of stock!');
      return;
    }
    setLoading(true);
    try {
      await addToCart(product.id, 1);
      toast.success('✓ Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to add to cart');
    } finally {
      setLoading(false);
    }
  };

  const handleIncrease = async (e) => {
    e.stopPropagation();
    if (quantity >= product.stock) {
      toast.error('Out of stock!');
      return;
    }
    setLoading(true);
    try {
      await updateQuantity(cartItem.id, quantity + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update quantity');
    } finally {
      setLoading(false);
    }
  };

  const handleDecrease = async (e) => {
    e.stopPropagation();
    setLoading(true);
    try {
      if (quantity - 1 <= 0) {
        await removeFromCart(cartItem.id);
      } else {
        await updateQuantity(cartItem.id, quantity - 1);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update quantity');
    } finally {
      setLoading(false);
    }
  };

  const displayPrice = product.offerPrice && parseFloat(product.offerPrice) < parseFloat(product.price)
    ? parseFloat(product.offerPrice)
    : parseFloat(product.price);

  const originalPrice = parseFloat(product.price);
  const hasDiscount = displayPrice < originalPrice;
  const discount = hasDiscount ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100) : 0;

  // Extract primary image - handle multiple formats
  let imgSrc = '';
  if (product.imageUrl) {
    imgSrc = product.imageUrl;
  } else if (Array.isArray(product.images) && product.images.length > 0) {
    imgSrc = product.images[0];
  } else if (typeof product.images === 'string' && product.images.trim()) {
    const imgs = product.images.split(',').map(s => s.trim());
    imgSrc = imgs[0];
  }
  
  // Fallback if no image found
  if (!imgSrc || imgSrc === '') {
    imgSrc = `https://via.placeholder.com/300?text=${encodeURIComponent(product.name)}`;
  }

  return (
    <div
      onClick={() => navigate(`/products/${product.id}`)}
      className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:scale-105 cursor-pointer border border-gray-100"
    >
      {/* Image Container - LARGER */}
      <div className="relative w-full h-56 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden group">
        <img
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          src={imgSrc}
          alt={product.name}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300?text=Image+Error';
          }}
        />
        
        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
            -{discount}%
          </div>
        )}

        {/* Stock Badge */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Category */}
        <p className="text-xs font-semibold text-green-600 uppercase tracking-wide">
          {product.category?.name || product.category || 'Grocery'}
        </p>

        {/* Name */}
        <h3 className="text-lg font-bold text-gray-900 line-clamp-2 leading-tight">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1">
          <span className="text-yellow-400">★★★★☆</span>
          <span className="text-xs text-gray-500">(4)</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 py-2">
          <span className="text-2xl font-bold text-green-600">
            ₹{displayPrice.toFixed(2)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-gray-400 line-through">
              ₹{originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        {/* Add/Quantity Controls */}
        <div
          className="pt-2"
          onClick={(e) => e.stopPropagation()}
        >
          {quantity === 0 ? (
            <button
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 px-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
              onClick={handleAddToCart}
              disabled={loading || product.stock <= 0}
            >
              Add to Cart
            </button>
          ) : (
            <div className="flex items-center justify-between bg-green-50 rounded-xl p-2 border-2 border-green-200">
              <button
                onClick={handleDecrease}
                className="w-10 h-10 rounded-lg bg-white hover:bg-red-50 text-red-500 font-bold text-lg transition disabled:opacity-50 flex items-center justify-center"
                disabled={loading}
              >
                −
              </button>
              <span className="text-lg font-bold text-gray-900 w-8 text-center">
                {quantity}
              </span>
              <button
                onClick={handleIncrease}
                className="w-10 h-10 rounded-lg bg-green-500 hover:bg-green-600 text-white font-bold text-lg transition disabled:opacity-50 flex items-center justify-center"
                disabled={loading || quantity >= product.stock}
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

import { Link } from 'react-router-dom';
import { BASE_URL } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addItem, removeItem, isInWishlist } = useWishlist();
  const inWishlist = isInWishlist(product._id);

  const getImageUrl = (image) => {
    if (!image) return 'https://via.placeholder.com/400';
    if (image.startsWith('/uploads')) return `${BASE_URL}${image}`;
    if (image.startsWith('http')) return image;
    return image;
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    try {
      await addToCart(product._id, 1);
      toast.success('Product added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error adding to cart');
    }
  };

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    try {
      if (inWishlist) {
        await removeItem(product._id);
        toast.success('Removed from wishlist');
      } else {
        await addItem(product._id);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating wishlist');
    }
  };

  return (
    <div className="bg-black/40 backdrop-blur-md border border-white/10 relative group flex flex-col h-full hover:shadow-glow-strong hover:-translate-y-1 hover:border-white/30 transition-all duration-300 rounded-xl overflow-hidden">
      <Link to={`/product/${product._id}`} className="flex flex-col h-full">
        <div className="aspect-[4/3] overflow-hidden relative border-b border-white/10 bg-secondary-100">
          <img
            src={getImageUrl(product.images?.[0])}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100"
            loading="lazy"
          />

          <div className="absolute top-3 left-3 flex gap-2">
            {product.inventoryCount < 10 && product.inventoryCount > 0 && (
              <span className="bg-black/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider border border-white/20 shadow-glow">
                Low Stock
              </span>
            )}
          </div>

          {user && user.role === 'buyer' && (
            <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button
                onClick={handleWishlistToggle}
                className={`w-10 h-10 border border-white/20 rounded-full flex items-center justify-center transition-all duration-200 backdrop-blur-md shadow-lg ${inWishlist
                  ? 'bg-white text-black'
                  : 'bg-black/50 text-white hover:bg-white hover:text-black'
                  }`}
                title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12.76 3.76a6 6 0 0 1 8.48 8.48l-8.53 8.54a1 1 0 0 1-1.42 0l-8.53-8.54a6 6 0 0 1 8.48-8.48h.02z" />
                </svg>
              </button>
            </div>
          )}

        </div>

        <div className="p-5 flex flex-col flex-grow">
          <div className="mb-2">
            <p className="text-xs font-bold text-secondary-400 uppercase tracking-widest">
              {product.category?.name || 'Collection'}
            </p>
          </div>
          <h3 className="font-bold font-heading text-xl text-white mb-2 line-clamp-2 leading-tight drop-shadow-md">
            {product.title}
          </h3>
          <p className="text-secondary-400 text-sm mb-4 line-clamp-2 flex-grow">
            {product.description}
          </p>

          <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs text-secondary-500 font-bold uppercase tracking-wider">Price</span>
              <span className="text-2xl font-bold text-white shadow-black drop-shadow-md">${product.price}</span>
            </div>

            {product.inventoryCount === 0 ? (
              <span className="px-4 py-2 bg-white/5 text-secondary-400 border border-white/10 text-sm font-bold uppercase tracking-wider">
                Sold Out
              </span>
            ) : (
              user && user.role === 'buyer' ? (
                <button
                  onClick={handleAddToCart}
                  className="w-12 h-12 bg-white text-black border border-white rounded-full flex items-center justify-center hover:bg-black hover:text-white hover:shadow-glow-strong transition-all duration-200"
                  title="Add to cart"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                </button>
              ) : null
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;


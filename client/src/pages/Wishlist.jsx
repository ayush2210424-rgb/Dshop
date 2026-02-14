import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { BASE_URL } from '../api/axios';
import { Link } from 'react-router-dom';

const Wishlist = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { wishlist, removeItem, emptyWishlistItems, loading: wishlistLoading } = useWishlist();
  const { addToCart } = useCart();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, [wishlist]);

  const handleAddToCart = async (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(productId, 1);
      alert('Product added to cart!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding to cart');
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      await removeItem(productId);
    } catch (error) {
      alert(error.response?.data?.message || 'Error removing from wishlist');
    }
  };

  const handleEmptyWishlist = async () => {
    if (!window.confirm('Are you sure you want to empty your wishlist?')) return;
    try {
      await emptyWishlistItems();
      alert('Wishlist emptied successfully');
    } catch (error) {
      alert(error.response?.data?.message || 'Error emptying wishlist');
    }
  };

  if (wishlistLoading || loading) {
    return <div className="container mx-auto px-4 py-8 text-center">Loading...</div>;
  }

  if (!wishlist.items || wishlist.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">My Wishlist</h1>
        <div className="text-center py-12">
          <p className="text-gray-500 text-xl mb-4">Your wishlist is empty</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Wishlist ({wishlist.items.length})</h1>
        <button
          onClick={handleEmptyWishlist}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Empty Wishlist
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlist.items.map((item) => {
          const product = item.productId;
          if (!product) return null;

          return (
            <div key={item._id} className="bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 transition-all hover:bg-white/10 group">
              <Link to={`/product/${product._id}`}>
                <div className="aspect-square overflow-hidden relative">
                  <img
                    src={product.images?.[0]?.startsWith('http') ? product.images[0] : (product.images?.[0] ? `${BASE_URL}${product.images[0]}` : 'https://via.placeholder.com/400')}
                    alt={product.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2 line-clamp-2 text-white group-hover:text-blue-400 transition-colors">{product.title}</h3>
                  <p className="text-2xl font-bold text-white mb-2">${product.price}</p>
                  {product.ratingAvg > 0 && (
                    <div className="flex items-center mt-2 bg-black/30 w-fit px-2 py-1 rounded">
                      <span className="text-yellow-400 text-sm">★</span>
                      <span className="ml-1 text-xs text-secondary-300">{product.ratingAvg.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </Link>
              <div className="absolute top-2 right-2">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleRemoveItem(product._id);
                  }}
                  className="w-8 h-8 flex items-center justify-center bg-black/50 text-white rounded-full backdrop-blur-md hover:bg-red-500 transition-colors border border-white/10"
                  title="Remove from wishlist"
                >
                  ✕
                </button>
              </div>
              <div className="p-4 pt-0">
                {product.inventoryCount > 0 ? (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleAddToCart(product._id);
                    }}
                    className="w-full bg-white text-black py-3 rounded-xl font-bold hover:shadow-glow hover:scale-[1.02] transition-all"
                  >
                    Add to Cart
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full bg-secondary-800/50 text-secondary-500 py-3 rounded-xl border border-white/5 cursor-not-allowed uppercase tracking-widest text-xs font-bold"
                  >
                    Out of Stock
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Wishlist;


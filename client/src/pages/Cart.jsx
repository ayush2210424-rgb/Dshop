import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getProduct } from '../api/products';

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, updateCartItem, removeItem, getCartTotal, getDeliveryFee, getGrandTotal, emptyCart } = useCart();
  const [cartProducts, setCartProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchCartProducts();
    }
  }, [cart, user]);

  const fetchCartProducts = async () => {
    if (!cart.items || cart.items.length === 0) {
      setCartProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const products = await Promise.all(
        cart.items.map(async (item) => {
          try {
            // Handle both string ID (guest) and object ID (logged in)
            const productId = typeof item.productId === 'string'
              ? item.productId
              : item.productId._id || item.productId;

            // If product is already populated, use it
            if (item.productId && typeof item.productId === 'object' && item.productId.title) {
              return {
                ...item,
                product: item.productId,
              };
            }

            const response = await getProduct(productId);
            return {
              ...item,
              product: response.data.product,
            };
          } catch (error) {
            console.error('Error fetching product:', error);
            return null;
          }
        })
      );
      setCartProducts(products.filter(Boolean));
    } catch (error) {
      console.error('Error fetching cart products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (item, newQuantity) => {
    // Extract productId - handle both string and object
    const productId = typeof item.productId === 'string'
      ? item.productId
      : item.productId._id || item.productId;

    if (newQuantity < 1) {
      await removeItem(productId);
    } else {
      await updateCartItem(productId, newQuantity);
    }
  };

  const handleCheckout = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  const handleEmptyCart = async () => {
    if (!window.confirm('Are you sure you want to empty your cart?')) return;
    try {
      await emptyCart();
      alert('Cart emptied successfully');
    } catch (error) {
      alert(error.response?.data?.message || 'Error emptying cart');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center min-h-[50vh] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-4 w-48 bg-white/20 rounded mb-4"></div>
          <p className="text-secondary-400">Loading cart...</p>
        </div>
      </div>
    );
  }

  if (cartProducts.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="bg-black/40 backdrop-blur-xl p-12 rounded-3xl border border-white/10 text-center shadow-glow max-w-2xl mx-auto">
          <div className="text-6xl mb-6 opacity-50">🛒</div>
          <h1 className="text-3xl font-bold font-heading text-white mb-4">Your Cart is Empty</h1>
          <p className="text-secondary-400 text-lg mb-8">Looks like you haven't made your choices yet.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-white text-black px-8 py-3 rounded-full font-bold hover:shadow-glow hover:scale-105 transition-all uppercase tracking-widest text-sm"
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 relative z-10">
      <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
        <h1 className="text-4xl font-bold font-heading text-white">Shopping Cart</h1>
        <button
          onClick={handleEmptyCart}
          className="text-red-400 hover:text-red-300 px-4 py-2 hover:bg-red-900/20 rounded-lg transition-colors text-sm font-bold uppercase tracking-wider border border-transparent hover:border-red-900/30"
        >
          Empty Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-glass">
            {cartProducts.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col sm:flex-row items-center p-6 border-b border-white/5 last:border-b-0 hover:bg-white/5 transition-colors gap-6"
              >
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                  <img
                    src={item.product.images?.[0]?.startsWith('/uploads') ? `http://localhost:5000${item.product.images[0]}` : (item.product.images?.[0] || 'https://via.placeholder.com/100')}
                    alt={item.product.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <h3 className="font-bold text-xl text-white font-heading mb-1">{item.product.title}</h3>
                  <p className="text-secondary-400 text-sm mb-2 font-mono">ID: {typeof item.productId === 'string' ? item.productId.slice(-6) : item.productId._id?.slice(-6)}</p>
                  <p className="text-white font-bold text-lg">${item.priceAtAdd || item.product.price}</p>
                </div>

                <div className="flex flex-col items-center gap-4">
                  <div className="flex items-center bg-black border border-white/20 rounded-full p-1">
                    <button
                      onClick={() => handleQuantityChange(item, item.quantity - 1)}
                      className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-bold text-white">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item, item.quantity + 1)}
                      className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all"
                      disabled={item.quantity >= item.product.inventoryCount}
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right w-full">
                    <p className="font-bold text-lg text-white drop-shadow-md">
                      ${((item.priceAtAdd || item.product.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      const productId = typeof item.productId === 'string'
                        ? item.productId
                        : item.productId._id || item.productId;
                      removeItem(productId);
                    }}
                    className="text-xs text-secondary-500 hover:text-red-400 transition-colors uppercase tracking-widest"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-black/60 backdrop-blur-xl rounded-2xl border border-white/10 p-8 sticky top-24 shadow-glow">
            <h2 className="text-2xl font-bold font-heading text-white mb-6 border-b border-white/10 pb-4">Order Summary</h2>
            <div className="space-y-4 mb-8 text-secondary-300">
              <div className="flex justify-between">
                <span>Subtotal ({cartProducts.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                <span className="text-white font-mono">${getCartTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="text-white font-mono">${getDeliveryFee().toFixed(2)}</span>
              </div>
              <div className="border-t border-dashed border-white/20 pt-4 flex justify-between items-baseline">
                <span className="font-bold text-lg text-white">Total</span>
                <span className="font-bold text-3xl text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">${getGrandTotal().toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={handleCheckout}
              className="w-full bg-white text-black py-4 rounded-xl hover:shadow-glow-strong text-lg font-bold uppercase tracking-widest transition-all transform hover:-translate-y-1"
            >
              Proceed to Checkout
            </button>
            <p className="text-xs text-center text-secondary-500 mt-4">
              Secure Checkout • Gentlemen's Guarantee
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

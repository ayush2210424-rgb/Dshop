import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import NotificationBell from './NotificationBell';

const Header = () => {
  const { user, logout } = useAuth();
  const { getCartItemCount } = useCart();
  const { getWishlistCount } = useWishlist();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="fixed w-full top-0 z-50 transition-all duration-300 glass shadow-soft">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-3xl font-bold font-heading tracking-tight hover:opacity-80 transition-opacity">
            <span className="text-gradient">Vendo.</span>
          </Link>

          <div className="flex items-center space-x-8">
            <Link to="/categories" className="text-white/70 hover:text-white font-medium transition-colors duration-300">
              Categories
            </Link>

            {user ? (
              <>
                {user.role === 'buyer' && (
                  <>
                    <Link to="/wishlist" className="relative text-white/70 hover:text-white transition-colors duration-300 group">
                      Wishlist
                      {getWishlistCount() > 0 && (
                        <span className="absolute -top-3 -right-3 bg-white text-black text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-glow group-hover:scale-110 transition-transform">
                          {getWishlistCount()}
                        </span>
                      )}
                    </Link>
                    <Link to="/cart" className="relative text-white/70 hover:text-white transition-colors duration-300 group">
                      Cart
                      {getCartItemCount() > 0 && (
                        <span className="absolute -top-3 -right-3 bg-white text-black text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-glow group-hover:scale-110 transition-transform">
                          {getCartItemCount()}
                        </span>
                      )}
                    </Link>
                  </>
                )}

                {user.role === 'seller' && (
                  <Link to="/seller/dashboard" className="text-white/70 hover:text-white font-medium transition-colors duration-300">
                    Dashboard
                  </Link>
                )}

                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" className="text-white/70 hover:text-white font-medium transition-colors duration-300">
                    Admin
                  </Link>
                )}

                {user.role === 'buyer' && (
                  <Link to="/orders" className="text-white/70 hover:text-white font-medium transition-colors duration-300">
                    Orders
                  </Link>
                )}

                <Link to="/profile" className="text-white/70 hover:text-white font-medium transition-colors duration-300">
                  Profile
                </Link>

                <NotificationBell />

                <div className="flex items-center space-x-4 pl-4 border-l border-white/10">
                  <span className="text-white font-medium text-sm">{user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="border border-white/20 bg-white/5 text-white px-5 py-2 text-sm font-medium hover:bg-white hover:text-black transition-all duration-300 rounded-sm"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-white/70 hover:text-white font-medium transition-colors duration-300">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-white text-black px-6 py-2.5 font-bold hover:bg-gray-200 hover:shadow-glow transform hover:-translate-y-0.5 transition-all duration-300 rounded-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;


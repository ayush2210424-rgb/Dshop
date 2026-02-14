import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { NotificationProvider } from './context/NotificationContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Login from './pages/Login';
import Register from './pages/Register';
import SellerDashboard from './pages/SellerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Categories from './pages/Categories';
import Profile from './pages/Profile';
import Wishlist from './pages/Wishlist';
import AboutUs from './pages/AboutUs';
import TermsAndConditions from './pages/TermsAndConditions';
import ContactSupport from './pages/ContactSupport';
import ReturnPolicy from './pages/ReturnPolicy';
import PrivacyPolicy from './pages/PrivacyPolicy';
import ShippingPolicy from './pages/ShippingPolicy';
import FAQ from './pages/FAQ';
import { Toaster } from 'react-hot-toast';

import { useState } from 'react';
import IntroSplash from './components/IntroSplash';
import BackgroundSkeleton from './components/BackgroundSkeleton';
import CursorSpotlight from './components/CursorSpotlight';

function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <NotificationProvider>
            <Router>
              <div className="min-h-screen flex flex-col font-sans relative">
                {showIntro && <IntroSplash onComplete={() => setShowIntro(false)} />}

                <BackgroundSkeleton />
                <CursorSpotlight />

                <Toaster position="top-right" toastOptions={{
                  style: {
                    background: '#000',
                    color: '#fff',
                    border: '1px solid #333',
                  },
                }} />

                <div className="relative z-10 flex-1 flex flex-col">
                  <Header />
                  <div className="flex-1">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/categories" element={<Categories />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/about" element={<AboutUs />} />
                      <Route path="/terms" element={<TermsAndConditions />} />
                      <Route path="/contact" element={<ContactSupport />} />
                      <Route path="/returns" element={<ReturnPolicy />} />
                      <Route path="/privacy" element={<PrivacyPolicy />} />
                      <Route path="/shipping" element={<ShippingPolicy />} />
                      <Route path="/faq" element={<FAQ />} />
                      <Route
                        path="/cart"
                        element={
                          <ProtectedRoute>
                            <Cart />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/wishlist"
                        element={
                          <ProtectedRoute requiredRole="buyer">
                            <Wishlist />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/checkout"
                        element={
                          <ProtectedRoute>
                            <Checkout />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/orders"
                        element={
                          <ProtectedRoute requiredRole="buyer">
                            <Orders />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/seller/dashboard"
                        element={
                          <ProtectedRoute requiredRole="seller">
                            <SellerDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/dashboard"
                        element={
                          <ProtectedRoute requiredRole="admin">
                            <AdminDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/profile"
                        element={
                          <ProtectedRoute>
                            <Profile />
                          </ProtectedRoute>
                        }
                      />
                    </Routes>
                  </div>
                  <Footer />
                </div>
              </div>
            </Router>
          </NotificationProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;


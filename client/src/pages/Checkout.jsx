import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { checkout } from '../api/orders';

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, getCartTotal, getDeliveryFee, getGrandTotal } = useCart();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [showPaymentConfirmation, setShowPaymentConfirmation] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
    paymentDetails: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const shippingAddress = {
        name: formData.name,
        street: formData.street,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        phone: formData.phone,
      };

      // Show payment confirmation
      setShowPaymentConfirmation(true);

      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      const response = await checkout({
        shippingAddress,
        paymentMethod,
        paymentDetails: formData.paymentDetails,
      });

      // Show success message
      alert('Payment successful! Order placed successfully!');
      navigate('/orders');
    } catch (error) {
      setShowPaymentConfirmation(false);
      alert(error.response?.data?.message || 'Error placing order');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  if (!cart.items || cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>

      {showPaymentConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold mb-2">Processing Payment...</h2>
                <p className="text-gray-600">Please wait while we process your payment</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <form onSubmit={handleSubmit} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 space-y-6">
            <h2 className="text-2xl font-bold font-heading mb-4 text-white">Shipping Address</h2>

            <div>
              <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Mobile Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="10-digit mobile number"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Street Address *</label>
              <input
                type="text"
                name="street"
                value={formData.street}
                onChange={handleChange}
                required
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">State *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Zip Code *</label>
              <input
                type="text"
                name="zipCode"
                value={formData.zipCode}
                onChange={handleChange}
                required
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
              />
            </div>

            <div className="border-t border-white/10 pt-6 mt-6">
              <h2 className="text-2xl font-bold font-heading mb-4 text-white">Payment Method</h2>

              <div className="space-y-3 mb-6">
                <label className="flex items-center space-x-3 cursor-pointer group p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 accent-white"
                  />
                  <span>Credit/Debit Card</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer group p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 accent-white"
                  />
                  <span>UPI</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer group p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 accent-white"
                  />
                  <span>Cash on Delivery</span>
                </label>
              </div>

              {paymentMethod === 'card' && (
                <div className="animate-fade-in">
                  <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Card Number *</label>
                  <input
                    type="text"
                    name="paymentDetails"
                    value={formData.paymentDetails}
                    onChange={handleChange}
                    placeholder="Enter card number (start with 4 for success)"
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                  />
                  <p className="text-xs text-secondary-500 mt-2">
                    Note: Use a card number starting with "4" for successful payment
                  </p>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="animate-fade-in">
                  <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">UPI ID *</label>
                  <input
                    type="text"
                    name="paymentDetails"
                    value={formData.paymentDetails}
                    onChange={handleChange}
                    placeholder="e.g., name@paytm, name@phonepe"
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                  />
                  <p className="text-xs text-secondary-500 mt-2">
                    Enter your UPI ID (must contain @)
                  </p>
                </div>
              )}

              {paymentMethod === 'cash' && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 animate-fade-in">
                  <p className="text-sm text-yellow-200">
                    You will pay cash when the order is delivered.
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black py-4 rounded-xl hover:bg-secondary-200 text-lg font-bold hover:shadow-glow transition-all"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </form>
        </div>

        <div>
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 sticky top-24">
            <h2 className="text-2xl font-bold font-heading mb-6 text-white">Order Summary</h2>
            <div className="space-y-4 mb-6 text-secondary-300">
              <div className="flex justify-between">
                <span>Items:</span>
                <span className="text-white font-mono">{cart.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="text-white font-mono">${getCartTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee:</span>
                <span className="text-white font-mono">${getDeliveryFee().toFixed(2)}</span>
              </div>
              <div className="border-t border-white/10 pt-4 flex justify-between font-bold text-xl text-white">
                <span>Total:</span>
                <span className="font-mono">${getGrandTotal().toFixed(2)}</span>
              </div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-xs text-secondary-500 leading-relaxed border border-white/5">
              By placing your order, you agree to our Terms of Service and Privacy Policy.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

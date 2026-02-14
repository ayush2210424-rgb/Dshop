import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login, forgotPassword, resetPassword } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const { login: setAuth } = useAuth();
  const { syncGuestCart } = useCart();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordData, setForgotPasswordData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [otpSent, setOtpSent] = useState(false);
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(formData);
      setAuth(response.data, response.data.token);
      await syncGuestCart();

      // Redirect based on role
      if (response.data.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (response.data.role === 'seller') {
        navigate('/seller/dashboard');
      } else {
        navigate('/');
      }
      toast.success('Logged in successfully!');
    } catch (error) {
      setError(error.response?.data?.message || 'Login failed');
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden px-4">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[100px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="max-w-md w-full space-y-8 bg-black/40 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-glass relative z-10">
        <div>
          <h2 className="text-center text-4xl font-bold font-heading text-white tracking-tight">Login</h2>
          <p className="mt-2 text-center text-sm text-secondary-400">
            Or{' '}
            <Link to="/register" className="text-white hover:text-white/80 font-bold underline decoration-white/30 hover:decoration-white transition-all">
              create a new account
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-900/30 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl backdrop-blur-md">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-bold text-secondary-400 uppercase tracking-wider mb-2">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="mt-1 block w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-secondary-600 focus:outline-none focus:border-white/50 focus:ring-1 focus:ring-white/50 transition-all"
              placeholder="name@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-bold text-secondary-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="mt-1 block w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-secondary-600 focus:outline-none focus:border-white/50 focus:ring-1 focus:ring-white/50 transition-all"
              placeholder="••••••••"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black py-3 px-4 rounded-xl font-bold hover:shadow-glow hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
            >
              {loading ? 'Logging in...' : 'Sign In'}
            </button>
          </div>
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="text-sm text-secondary-400 hover:text-white transition-colors"
            >
              Forgot Password?
            </button>
          </div>
        </form>

        {showForgotPassword && (
          <div className="mt-6 p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md animate-slide-up">
            <h3 className="text-xl font-bold text-white mb-4">Reset Password</h3>
            {!otpSent ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setForgotPasswordLoading(true);
                  setError('');
                  try {
                    await forgotPassword(forgotPasswordData.email);
                    setOtpSent(true);
                    toast.success('OTP sent to your email address');
                  } catch (error) {
                    setError(error.response?.data?.message || 'Error sending OTP');
                    toast.error(error.response?.data?.message || 'Error sending OTP');
                  } finally {
                    setForgotPasswordLoading(false);
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-secondary-400 mb-1">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotPasswordData.email}
                    onChange={(e) =>
                      setForgotPasswordData({ ...forgotPasswordData, email: e.target.value })
                    }
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-secondary-600 focus:outline-none focus:border-white/50 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotPasswordLoading}
                  className="w-full bg-white/10 text-white border border-white/20 py-2 px-4 rounded-xl hover:bg-white hover:text-black transition-all disabled:opacity-50"
                >
                  {forgotPasswordLoading ? 'Sending...' : 'Send OTP'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setOtpSent(false);
                    setForgotPasswordData({ email: '', otp: '', newPassword: '', confirmPassword: '' });
                  }}
                  className="w-full text-secondary-400 py-2 px-4 hover:text-white transition-colors"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (forgotPasswordData.newPassword !== forgotPasswordData.confirmPassword) {
                    setError('Passwords do not match');
                    toast.error('Passwords do not match');
                    return;
                  }
                  if (forgotPasswordData.newPassword.length < 6) {
                    setError('Password must be at least 6 characters long');
                    toast.error('Password must be at least 6 characters long');
                    return;
                  }
                  setForgotPasswordLoading(true);
                  setError('');
                  try {
                    await resetPassword(
                      forgotPasswordData.email,
                      forgotPasswordData.otp,
                      forgotPasswordData.newPassword
                    );
                    toast.success('Password reset successfully! Please login with your new password.');
                    setShowForgotPassword(false);
                    setOtpSent(false);
                    setForgotPasswordData({ email: '', otp: '', newPassword: '', confirmPassword: '' });
                  } catch (error) {
                    setError(error.response?.data?.message || 'Error resetting password');
                    toast.error(error.response?.data?.message || 'Error resetting password');
                  } finally {
                    setForgotPasswordLoading(false);
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-secondary-400 mb-1">
                    Enter OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength="6"
                    value={forgotPasswordData.otp}
                    onChange={(e) =>
                      setForgotPasswordData({ ...forgotPasswordData, otp: e.target.value })
                    }
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-secondary-600 focus:outline-none focus:border-white/50 transition-all"
                    placeholder="6-digit OTP"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-400 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={forgotPasswordData.newPassword}
                    onChange={(e) =>
                      setForgotPasswordData({ ...forgotPasswordData, newPassword: e.target.value })
                    }
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-secondary-600 focus:outline-none focus:border-white/50 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-400 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    value={forgotPasswordData.confirmPassword}
                    onChange={(e) =>
                      setForgotPasswordData({ ...forgotPasswordData, confirmPassword: e.target.value })
                    }
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-secondary-600 focus:outline-none focus:border-white/50 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotPasswordLoading}
                  className="w-full bg-white text-black py-2 px-4 rounded-xl font-bold hover:shadow-glow transition-all disabled:opacity-50"
                >
                  {forgotPasswordLoading ? 'Resetting...' : 'Reset Password'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setForgotPasswordData({ ...forgotPasswordData, otp: '', newPassword: '', confirmPassword: '' });
                  }}
                  className="w-full text-secondary-400 py-2 px-4 hover:text-white transition-colors"
                >
                  Resend OTP
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProduct } from '../api/products';
import { checkCanRate, createRating } from '../api/ratings';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { BASE_URL } from '../api/axios';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addItem, removeItem, isInWishlist } = useWishlist();
  const [product, setProduct] = useState(null);
  const inWishlist = product ? isInWishlist(product._id) : false;
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userReview, setUserReview] = useState(null);

  // New States for Rating Logic
  const [canRate, setCanRate] = useState(false);
  const [ratingOrderId, setRatingOrderId] = useState(null);
  const [ratingCheckLoading, setRatingCheckLoading] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id, user?._id]);

  useEffect(() => {
    if (user && user.role === 'buyer' && product) {
      checkRatingEligibility();
    }
  }, [user, product]);

  const checkRatingEligibility = async () => {
    setRatingCheckLoading(true);
    try {
      const { data } = await checkCanRate(id);
      setCanRate(data.canRate);
      if (data.canRate) {
        setRatingOrderId(data.orderId);
      }
    } catch (error) {
      console.error('Error checking rating eligibility:', error);
      setCanRate(false);
    } finally {
      setRatingCheckLoading(false);
    }
  };

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await getProduct(id);
      setProduct(response.data.product);
      setReviews(response.data.reviews || []);

      // Find user's review if logged in
      if (user) {
        const myReview = response.data.reviews?.find(r => r.userId._id === user._id);
        if (myReview) {
          setUserReview(myReview);
          setReviewForm({ rating: myReview.rating, comment: myReview.comment || '' });
        } else {
          setUserReview(null);
          setReviewForm({ rating: 5, comment: '' });
        }
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await addToCart(product._id, quantity);
      alert('Product added to cart!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding to cart');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (!canRate && !userReview) {
      alert('You can only review products you have purchased and received.');
      return;
    }

    try {
      if (userReview) {
        alert('Reviews cannot be edited in this system (Immutable Ratings).');
        return;
      }

      await createRating({
        productId: id,
        orderId: ratingOrderId,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });

      alert('Review submitted successfully!');
      setShowReviewForm(false);
      fetchProduct();
      checkRatingEligibility(); // Re-check to update state
    } catch (error) {
      alert(error.response?.data?.message || 'Error submitting review');
    }
  };

  const handleAskQuestion = () => {
    // Placeholder for Ask Question functionality
    // In a real app, this would open a modal or navigate to a chat
    const subject = encodeURIComponent(`Question about ${product.title}`);
    const body = encodeURIComponent(`Hi, I have a question about this product...`);
    window.location.href = `mailto:support@vendo.com?subject=${subject}&body=${body}`;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center min-h-[50vh] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-4 w-48 bg-white/20 rounded mb-4"></div>
          <p className="text-secondary-400">Loading details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8 text-center min-h-[50vh] flex items-center justify-center">
        <div className="bg-black/40 backdrop-blur-md p-8 rounded-2xl border border-white/10 text-center">
          <div className="text-6xl mb-4 opacity-50">🔍</div>
          <h2 className="text-2xl font-bold text-white mb-2">Product Not Found</h2>
          <button onClick={() => navigate('/')} className="mt-4 px-6 py-2 bg-white text-black font-bold rounded-full hover:shadow-glow transition-all">
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 relative z-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square bg-secondary-900/50 rounded-2xl overflow-hidden border border-white/10 relative group">
            <img
              src={product.images?.[0]?.startsWith('http') ? product.images[0] : (product.images?.[0] ? `${BASE_URL}${product.images[0]}` : 'https://via.placeholder.com/600')}
              alt={product.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Glossy overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none"></div>
          </div>
          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {product.images.slice(1, 5).map((img, idx) => (
                <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-white/10 opacity-70 hover:opacity-100 transition-opacity cursor-pointer">
                  <img
                    src={img?.startsWith('http') ? img : `${BASE_URL}${img}`}
                    alt={`${product.title} ${idx + 2}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="bg-black/40 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-glow relative overflow-hidden">
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

            <div className="relative z-10">
              <span className="inline-block px-3 py-1 bg-white/10 border border-white/20 rounded-full text-xs font-bold text-white uppercase tracking-widest mb-6">
                {product.categoryId?.name || 'Collection'}
              </span>

              <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4 text-white leading-tight drop-shadow-lg">{product.title}</h1>

              <div className="flex items-center mb-6 text-sm text-secondary-400">
                {product.ratingAvg > 0 && (
                  <div className="flex items-center bg-black/50 px-3 py-1 rounded-lg border border-white/10 mr-4">
                    <span className="text-yellow-400 text-lg mr-1">★</span>
                    <span className="font-bold text-white">{product.ratingAvg.toFixed(1)}</span>
                    <span className="ml-2 border-l border-white/20 pl-2">
                      {reviews.length} reviews
                    </span>
                  </div>
                )}
                <span className="text-secondary-500">Item ID: {product._id.slice(-6).toUpperCase()}</span>
              </div>

              <p className="text-3xl font-bold text-white mb-6 font-heading flex items-baseline gap-2">
                ${product.price}
                <span className="text-sm font-normal text-secondary-500 line-through opacity-50">${(product.price * 1.2).toFixed(2)}</span>
              </p>

              <div className="prose prose-invert prose-sm mb-8 text-secondary-300">
                <p>{product.description}</p>
              </div>

              <div className="mb-8 p-6 bg-white/5 rounded-xl border border-white/10">
                <label className="block mb-3 text-sm font-bold text-secondary-400 uppercase tracking-wider">Quantity</label>
                <div className="flex items-center justify-between">
                  {/* Quantity Stepper */}
                  <div className="flex items-center bg-black border border-white/20 rounded-full p-1">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all"
                    >
                      -
                    </button>
                    <span className="w-12 text-center text-xl font-bold text-white">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.inventoryCount, quantity + 1))}
                      className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all"
                      disabled={quantity >= product.inventoryCount}
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-secondary-400 mb-1">Status</p>
                    <p className={`font-bold ${product.inventoryCount < 5 ? 'text-red-400' : 'text-green-400'}`}>
                      {product.inventoryCount} In Stock
                    </p>
                  </div>
                </div>
              </div>

              {product.inventoryCount > 0 ? (
                <div className="flex gap-4">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 bg-white text-black py-4 rounded-xl hover:bg-secondary-200 text-lg font-bold hover:shadow-glow-strong transition-all duration-300 transform hover:-translate-y-1"
                  >
                    Add to Cart
                  </button>
                  {user && user.role === 'buyer' && (
                    <button
                      onClick={async () => {
                        try {
                          if (inWishlist) {
                            await removeItem(product._id);
                          } else {
                            await addItem(product._id);
                          }
                        } catch (error) {
                          alert(error.response?.data?.message || 'Error updating wishlist');
                        }
                      }}
                      className={`px-6 py-4 rounded-xl text-2xl border transition-all duration-300 ${inWishlist
                        ? 'bg-transparent border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                        : 'bg-transparent border-white/20 text-white hover:border-white hover:shadow-glow'
                        }`}
                    >
                      {inWishlist ? '❤️' : '🤍'}
                    </button>
                  )}
                </div>
              ) : (
                <button
                  disabled
                  className="w-full bg-secondary-800 text-secondary-500 py-4 rounded-xl border border-white/5 cursor-not-allowed font-bold tracking-widest uppercase"
                >
                  Sold Out
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 flex justify-between text-xs text-secondary-500 px-4">
            <span>Sold by: <strong className="text-secondary-300">{product.sellerId?.name}</strong></span>
            <span>Ref: {product._id}</span>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-20 max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-white/10">
          <h2 className="text-3xl font-bold font-heading text-white">Guest Reviews</h2>
          {user && user.role === 'buyer' && (
            <>
              {userReview ? (
                <div className="text-secondary-400 font-medium">
                  You have already reviewed this product.
                </div>
              ) : canRate ? (
                <button
                  onClick={() => {
                    setShowReviewForm(!showReviewForm);
                    setReviewForm({ rating: 5, comment: '' });
                  }}
                  className="text-white border border-white/30 px-6 py-2 rounded-full hover:bg-white hover:text-black transition-all hover:shadow-glow"
                >
                  {showReviewForm ? 'Cancel' : 'Write a Review'}
                </button>
              ) : (
                <button
                  onClick={handleAskQuestion}
                  className="text-white border border-dashed border-white/30 px-6 py-2 rounded-full hover:bg-white/10 transition-all"
                >
                  Ask a Question
                </button>
              )}
            </>
          )}
        </div>

        {showReviewForm && canRate && (
          <div className="bg-black/60 backdrop-blur-md p-8 rounded-3xl border border-white/10 shadow-glow mb-12 animate-slide-up">
            <form onSubmit={handleSubmitReview}>
              <h3 className="text-xl font-bold text-white mb-6">
                Share your thoughts
              </h3>

              <div className="mb-6">
                <label className="block mb-3 font-bold text-secondary-400 uppercase tracking-wider text-xs">Rating</label>
                <div className="flex items-center space-x-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                      className={`text-4xl transition-all duration-200 transform hover:scale-110 ${star <= reviewForm.rating ? 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]' : 'text-gray-800'
                        }`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="text-secondary-400 font-mono ml-4 text-xs tracking-widest">{reviewForm.rating} / 5</span>
                </div>
              </div>

              <div className="mb-6">
                <label className="block mb-3 font-bold text-secondary-400 uppercase tracking-wider text-xs">Your Experience</label>
                <textarea
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-secondary-600 focus:outline-none focus:border-white/50 focus:ring-1 focus:ring-white/50 transition-all"
                  rows="4"
                  placeholder="What did you like or dislike?"
                />
              </div>

              <button
                type="submit"
                className="bg-white text-black px-8 py-3 rounded-full font-bold hover:shadow-glow hover:scale-105 transition-all"
              >
                Post Review
              </button>
            </form>
          </div>
        )}

        <div className="space-y-6">
          {reviews.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl bg-white/5">
              <p className="text-secondary-400">No reviews yet. Be the first to break the silence.</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div key={review._id} className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/5 hover:border-white/20 transition-all hover:bg-white/10">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-gray-700 to-black rounded-full flex items-center justify-center text-white border border-white/20 font-bold shadow-inner">
                      {review.userId?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg">{review.userId?.name || 'Anonymous'}</h4>
                      <p className="text-xs text-secondary-500 font-mono uppercase">
                        {new Date(review.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex text-yellow-500 text-sm tracking-widest">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} className={star <= review.rating ? 'opacity-100' : 'opacity-20 grayscale'}>★</span>
                    ))}
                  </div>
                </div>
                {review.comment && (
                  <p className="text-secondary-300 leading-relaxed font-light pl-16 border-l border-white/10 ml-6">
                    "{review.comment}"
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;


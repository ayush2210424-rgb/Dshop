import Rating from '../models/Rating.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { logRating } from '../utils/blockchainLogger.js';

// @desc    Create a rating (immutable)
// @route   POST /api/ratings
// @access  Private (Buyer only)
export const createRating = async (req, res) => {
    try {
        const { productId, orderId, rating, comment } = req.body;

        // Validate rating
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Please provide a valid rating (1-5)' });
        }

        if (!productId || !orderId) {
            return res.status(400).json({ message: 'Product ID and Order ID are required' });
        }

        // Check if product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Verify the user has purchased this product
        const order = await Order.findOne({
            _id: orderId,
            userId: req.user._id,
            status: 'Delivered', // Only delivered orders can be rated
        });

        if (!order) {
            return res.status(403).json({
                message: 'You can only rate products from delivered orders'
            });
        }

        // Verify the product is in the order
        const productInOrder = order.items.some(
            item => item.productId.toString() === productId
        );

        if (!productInOrder) {
            return res.status(403).json({
                message: 'This product is not in the specified order'
            });
        }

        // Check if rating already exists
        const existingRating = await Rating.findOne({
            userId: req.user._id,
            productId,
        });

        if (existingRating) {
            return res.status(400).json({
                message: 'You have already rated this product. Ratings are immutable and cannot be changed.'
            });
        }

        // Create immutable rating
        const newRating = await Rating.create({
            userId: req.user._id,
            productId,
            orderId,
            rating,
            comment: comment || '',
        });

        // Update product average rating
        const allRatings = await Rating.find({ productId });
        const avgRating = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;
        product.ratingAvg = Math.round(avgRating * 10) / 10;
        await product.save();

        // Update seller reputation
        const seller = await User.findById(product.sellerId);
        if (seller) {
            const sellerProducts = await Product.find({ sellerId: seller._id });
            const sellerProductIds = sellerProducts.map(p => p._id);

            const sellerRatings = await Rating.find({
                productId: { $in: sellerProductIds }
            });

            if (sellerRatings.length > 0) {
                const sellerAvgRating = sellerRatings.reduce((sum, r) => sum + r.rating, 0) / sellerRatings.length;
                seller.sellerReputation = Math.round(sellerAvgRating * 10) / 10;
                await seller.save();
            }
        }

        // Log to blockchain
        await logRating({
            ratingId: newRating._id,
            userId: req.user._id,
            productId,
            rating,
            comment: comment || '',
        });

        const populatedRating = await Rating.findById(newRating._id)
            .populate('userId', 'name')
            .populate('productId', 'title');

        res.status(201).json({
            message: 'Rating submitted successfully',
            rating: populatedRating,
        });
    } catch (error) {
        console.error('Error creating rating:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get ratings for a product
// @route   GET /api/ratings/product/:productId
// @access  Public
export const getProductRatings = async (req, res) => {
    try {
        const { productId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const ratings = await Rating.find({ productId })
            .populate('userId', 'name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Rating.countDocuments({ productId });

        // Calculate rating distribution
        const allRatings = await Rating.find({ productId });
        const distribution = {
            5: allRatings.filter(r => r.rating === 5).length,
            4: allRatings.filter(r => r.rating === 4).length,
            3: allRatings.filter(r => r.rating === 3).length,
            2: allRatings.filter(r => r.rating === 2).length,
            1: allRatings.filter(r => r.rating === 1).length,
        };

        const avgRating = allRatings.length > 0
            ? allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length
            : 0;

        res.json({
            ratings,
            page,
            pages: Math.ceil(total / limit),
            total,
            avgRating: Math.round(avgRating * 10) / 10,
            distribution,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user's ratings
// @route   GET /api/ratings/user
// @access  Private
export const getUserRatings = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const ratings = await Rating.find({ userId: req.user._id })
            .populate('productId', 'title images')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Rating.countDocuments({ userId: req.user._id });

        res.json({
            ratings,
            page,
            pages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Check if user can rate a product
// @route   GET /api/ratings/can-rate/:productId
// @access  Private
export const canRateProduct = async (req, res) => {
    try {
        const { productId } = req.params;

        // Check if already rated
        const existingRating = await Rating.findOne({
            userId: req.user._id,
            productId,
        });

        if (existingRating) {
            return res.json({
                canRate: false,
                reason: 'Already rated',
                rating: existingRating,
            });
        }

        // Check if user has a delivered order with this product
        const orders = await Order.find({
            userId: req.user._id,
            status: 'Delivered',
        });

        const hasDeliveredOrder = orders.some(order =>
            order.items.some(item => item.productId.toString() === productId)
        );

        if (!hasDeliveredOrder) {
            return res.json({
                canRate: false,
                reason: 'No delivered order with this product',
            });
        }

        // Find the order ID for rating
        const orderWithProduct = orders.find(order =>
            order.items.some(item => item.productId.toString() === productId)
        );

        res.json({
            canRate: true,
            orderId: orderWithProduct._id,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

import Rating from '../models/Rating.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

/**
 * User-User Collaborative Filtering Recommendation System
 * 
 * Algorithm:
 * 1. Find users similar to the current user based on rating patterns
 * 2. Predict ratings for products the user hasn't rated
 * 3. Calculate final score = Predicted Rating + Seller Reputation
 * 4. Return Top-N products
 */

// Calculate similarity between two users using Pearson correlation
const calculateUserSimilarity = (userRatings, otherUserRatings) => {
    // Find common products
    const commonProducts = userRatings.filter(ur =>
        otherUserRatings.some(our => our.productId.toString() === ur.productId.toString())
    );

    if (commonProducts.length === 0) return 0;

    // Calculate means
    const userMean = commonProducts.reduce((sum, r) => {
        const userRating = userRatings.find(ur => ur.productId.toString() === r.productId.toString());
        return sum + userRating.rating;
    }, 0) / commonProducts.length;

    const otherMean = commonProducts.reduce((sum, r) => {
        const otherRating = otherUserRatings.find(our => our.productId.toString() === r.productId.toString());
        return sum + otherRating.rating;
    }, 0) / commonProducts.length;

    // Calculate Pearson correlation
    let numerator = 0;
    let userSquareSum = 0;
    let otherSquareSum = 0;

    commonProducts.forEach(r => {
        const userRating = userRatings.find(ur => ur.productId.toString() === r.productId.toString()).rating;
        const otherRating = otherUserRatings.find(our => our.productId.toString() === r.productId.toString()).rating;

        const userDiff = userRating - userMean;
        const otherDiff = otherRating - otherMean;

        numerator += userDiff * otherDiff;
        userSquareSum += userDiff * userDiff;
        otherSquareSum += otherDiff * otherDiff;
    });

    const denominator = Math.sqrt(userSquareSum * otherSquareSum);

    if (denominator === 0) return 0;

    return numerator / denominator;
};

// Predict rating for a product based on similar users
const predictRating = (productId, userRatings, similarUsers) => {
    let weightedSum = 0;
    let similaritySum = 0;

    similarUsers.forEach(({ userId, similarity, ratings }) => {
        const rating = ratings.find(r => r.productId.toString() === productId.toString());

        if (rating) {
            weightedSum += similarity * rating.rating;
            similaritySum += Math.abs(similarity);
        }
    });

    if (similaritySum === 0) {
        // No similar users rated this product, return average rating
        return 3; // Neutral rating
    }

    return weightedSum / similaritySum;
};

// @desc    Get personalized recommendations
// @route   GET /api/recommendations
// @access  Private
export const getRecommendations = async (req, res) => {
    try {
        const topN = parseInt(req.query.limit) || 10;
        const minSimilarity = 0.1; // Minimum similarity threshold

        // Get current user's ratings
        const userRatings = await Rating.find({ userId: req.user._id });

        if (userRatings.length === 0) {
            // New user with no ratings - return popular products
            const popularProducts = await Product.find({ inventoryCount: { $gt: 0 } })
                .populate('categoryId', 'name slug')
                .populate('sellerId', 'name sellerReputation')
                .sort({ ratingAvg: -1 })
                .limit(topN);

            return res.json({
                recommendations: popularProducts,
                method: 'popular',
                message: 'Showing popular products. Rate some products to get personalized recommendations!',
            });
        }

        // Get all other users and their ratings
        const allUsers = await User.find({
            _id: { $ne: req.user._id },
            role: 'buyer',
        });

        const similarUsers = [];

        // Calculate similarity with each user
        for (const user of allUsers) {
            const otherUserRatings = await Rating.find({ userId: user._id });

            if (otherUserRatings.length === 0) continue;

            const similarity = calculateUserSimilarity(userRatings, otherUserRatings);

            if (similarity > minSimilarity) {
                similarUsers.push({
                    userId: user._id,
                    similarity,
                    ratings: otherUserRatings,
                });
            }
        }

        // Sort by similarity (descending)
        similarUsers.sort((a, b) => b.similarity - a.similarity);

        if (similarUsers.length === 0) {
            // No similar users found - return popular products
            const popularProducts = await Product.find({ inventoryCount: { $gt: 0 } })
                .populate('categoryId', 'name slug')
                .populate('sellerId', 'name sellerReputation')
                .sort({ ratingAvg: -1 })
                .limit(topN);

            return res.json({
                recommendations: popularProducts,
                method: 'popular',
                message: 'No similar users found. Showing popular products.',
            });
        }

        // Get products the user hasn't rated
        const ratedProductIds = userRatings.map(r => r.productId.toString());
        const unratedProducts = await Product.find({
            _id: { $nin: ratedProductIds },
            inventoryCount: { $gt: 0 },
        }).populate('sellerId', 'sellerReputation');

        // Predict ratings and calculate final scores
        const productScores = [];

        for (const product of unratedProducts) {
            const predictedRating = predictRating(
                product._id,
                userRatings,
                similarUsers.slice(0, 10) // Use top 10 similar users
            );

            const sellerReputation = product.sellerId?.sellerReputation || 0;

            // Final Score = Predicted Rating + Seller Reputation
            const finalScore = predictedRating + sellerReputation;

            productScores.push({
                product,
                predictedRating: Math.round(predictedRating * 10) / 10,
                sellerReputation: Math.round(sellerReputation * 10) / 10,
                finalScore: Math.round(finalScore * 10) / 10,
            });
        }

        // Sort by final score (descending)
        productScores.sort((a, b) => b.finalScore - a.finalScore);

        // Get top N recommendations
        const topRecommendations = productScores.slice(0, topN);

        // Populate full product details
        const recommendations = await Product.find({
            _id: { $in: topRecommendations.map(r => r.product._id) },
        })
            .populate('categoryId', 'name slug')
            .populate('sellerId', 'name sellerReputation');

        // Add scores to recommendations
        const recommendationsWithScores = recommendations.map(product => {
            const scoreData = topRecommendations.find(
                r => r.product._id.toString() === product._id.toString()
            );

            return {
                ...product.toObject(),
                predictedRating: scoreData.predictedRating,
                sellerReputation: scoreData.sellerReputation,
                recommendationScore: scoreData.finalScore,
            };
        });

        res.json({
            recommendations: recommendationsWithScores,
            method: 'collaborative_filtering',
            similarUsersCount: similarUsers.length,
            message: `Personalized recommendations based on ${similarUsers.length} similar users`,
        });
    } catch (error) {
        console.error('Error generating recommendations:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get recommendations by category
// @route   GET /api/recommendations/category/:categoryId
// @access  Public
export const getRecommendationsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const limit = parseInt(req.query.limit) || 10;

        // Get top-rated products in the category
        const products = await Product.find({
            categoryId,
            inventoryCount: { $gt: 0 },
        })
            .populate('categoryId', 'name slug')
            .populate('sellerId', 'name sellerReputation')
            .sort({ ratingAvg: -1 })
            .limit(limit);

        res.json({
            recommendations: products,
            method: 'category_based',
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get similar products (based on category and ratings)
// @route   GET /api/recommendations/similar/:productId
// @access  Public
export const getSimilarProducts = async (req, res) => {
    try {
        const { productId } = req.params;
        const limit = parseInt(req.query.limit) || 6;

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Find similar products in the same category
        const similarProducts = await Product.find({
            _id: { $ne: productId },
            categoryId: product.categoryId,
            inventoryCount: { $gt: 0 },
        })
            .populate('categoryId', 'name slug')
            .populate('sellerId', 'name sellerReputation')
            .sort({ ratingAvg: -1 })
            .limit(limit);

        res.json({
            recommendations: similarProducts,
            method: 'similar_products',
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

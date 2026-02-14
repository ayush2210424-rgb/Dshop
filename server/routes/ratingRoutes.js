import express from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import {
    createRating,
    getProductRatings,
    getUserRatings,
    canRateProduct,
} from '../controllers/ratingController.js';

const router = express.Router();

// Create rating (buyers only, must have purchased)
router.post('/', protect, requireRole('buyer'), createRating);

// Get ratings for a product (public)
router.get('/product/:productId', getProductRatings);

// Get user's ratings (private)
router.get('/user', protect, getUserRatings);

// Check if user can rate a product (private)
router.get('/can-rate/:productId', protect, canRateProduct);

export default router;

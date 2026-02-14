import express from 'express';
import { protect } from '../middleware/auth.js';
import {
    getRecommendations,
    getRecommendationsByCategory,
    getSimilarProducts,
} from '../controllers/recommendationController.js';

const router = express.Router();

// Get personalized recommendations (private - requires user ratings)
router.get('/', protect, getRecommendations);

// Get recommendations by category (public)
router.get('/category/:categoryId', getRecommendationsByCategory);

// Get similar products (public)
router.get('/similar/:productId', getSimilarProducts);

export default router;

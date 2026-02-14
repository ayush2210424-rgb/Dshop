import BlockchainLog from '../models/BlockchainLog.js';
import crypto from 'crypto';

/**
 * Dummy Blockchain Logger
 * Simulates blockchain interaction by logging events to MongoDB
 * No real on-chain storage - for demonstration purposes only
 */

// Generate a simulated block hash
const generateBlockHash = (data) => {
    const hash = crypto.createHash('sha256');
    hash.update(JSON.stringify(data) + Date.now().toString());
    return hash.digest('hex');
};

/**
 * Log a purchase event to the blockchain
 * @param {Object} orderData - Order information
 * @returns {Promise<Object>} - Logged blockchain entry
 */
export const logPurchase = async (orderData) => {
    try {
        const { orderId, userId, items, totalAmount } = orderData;

        const logData = {
            orderId,
            totalAmount,
            itemCount: items.length,
            products: items.map(item => ({
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
            })),
        };

        const blockHash = generateBlockHash(logData);

        const log = await BlockchainLog.create({
            eventType: 'purchase',
            userId,
            orderId,
            data: logData,
            blockHash,
        });

        console.log(`[BLOCKCHAIN] Purchase logged - Order: ${orderId}, Hash: ${blockHash.substring(0, 16)}...`);

        return log;
    } catch (error) {
        console.error('[BLOCKCHAIN] Error logging purchase:', error.message);
        throw error;
    }
};

/**
 * Log a rating event to the blockchain
 * @param {Object} ratingData - Rating information
 * @returns {Promise<Object>} - Logged blockchain entry
 */
export const logRating = async (ratingData) => {
    try {
        const { ratingId, userId, productId, rating, comment } = ratingData;

        const logData = {
            ratingId,
            productId,
            rating,
            comment: comment || 'No comment',
        };

        const blockHash = generateBlockHash(logData);

        const log = await BlockchainLog.create({
            eventType: 'rating',
            userId,
            productId,
            ratingId,
            data: logData,
            blockHash,
        });

        console.log(`[BLOCKCHAIN] Rating logged - Product: ${productId}, Rating: ${rating}, Hash: ${blockHash.substring(0, 16)}...`);

        return log;
    } catch (error) {
        console.error('[BLOCKCHAIN] Error logging rating:', error.message);
        throw error;
    }
};

/**
 * Get blockchain logs for a specific user
 * @param {String} userId - User ID
 * @returns {Promise<Array>} - Array of blockchain logs
 */
export const getUserBlockchainLogs = async (userId) => {
    try {
        const logs = await BlockchainLog.find({ userId })
            .sort({ timestamp: -1 })
            .limit(100);

        return logs;
    } catch (error) {
        console.error('[BLOCKCHAIN] Error fetching user logs:', error.message);
        throw error;
    }
};

/**
 * Verify blockchain log integrity (simulated)
 * @param {String} logId - Log ID to verify
 * @returns {Promise<Boolean>} - Verification result
 */
export const verifyBlockchainLog = async (logId) => {
    try {
        const log = await BlockchainLog.findById(logId);

        if (!log) {
            return false;
        }

        // Simulate verification by regenerating hash
        const expectedHash = generateBlockHash(log.data);

        // In a real blockchain, we would verify against the chain
        // Here we just check if the hash exists
        return !!log.blockHash;
    } catch (error) {
        console.error('[BLOCKCHAIN] Error verifying log:', error.message);
        return false;
    }
};

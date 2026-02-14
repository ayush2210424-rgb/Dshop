import mongoose from 'mongoose';

const blockchainLogSchema = new mongoose.Schema({
    eventType: {
        type: String,
        required: true,
        enum: ['purchase', 'rating'],
    },
    timestamp: {
        type: Date,
        default: Date.now,
        immutable: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
    },
    ratingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Rating',
    },
    data: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
    },
    blockHash: {
        type: String,
        // Simulated hash for dummy blockchain
    },
});

// Prevent updates and deletes (blockchain immutability)
blockchainLogSchema.pre('findOneAndUpdate', function (next) {
    next(new Error('Blockchain logs cannot be updated'));
});

blockchainLogSchema.pre('findOneAndDelete', function (next) {
    next(new Error('Blockchain logs cannot be deleted'));
});

const BlockchainLog = mongoose.model('BlockchainLog', blockchainLogSchema);

export default BlockchainLog;

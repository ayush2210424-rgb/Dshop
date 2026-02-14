import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    comment: {
        type: String,
        trim: true,
        maxlength: 500,
    },
    createdAt: {
        type: Date,
        default: Date.now,
        immutable: true, // Cannot be changed
    },
});

// Ensure one rating per user per product (immutable)
ratingSchema.index({ userId: 1, productId: 1 }, { unique: true });

// Prevent updates and deletes
ratingSchema.pre('findOneAndUpdate', function (next) {
    next(new Error('Ratings cannot be updated'));
});

ratingSchema.pre('findOneAndDelete', function (next) {
    next(new Error('Ratings cannot be deleted'));
});

ratingSchema.pre('remove', function (next) {
    next(new Error('Ratings cannot be deleted'));
});

const Rating = mongoose.model('Rating', ratingSchema);

export default Rating;

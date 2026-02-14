import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';
import Category from './models/Category.js';
import Order from './models/Order.js';
import Rating from './models/Rating.js';
import BlockchainLog from './models/BlockchainLog.js';
import { logPurchase, logRating } from './utils/blockchainLogger.js';

dotenv.config();

const users = [
    {
        name: 'Admin User',
        email: 'admin@vendo.com',
        passwordHash: 'password123',
        role: 'admin'
    },
    {
        name: 'Tech Seller (High Rep)',
        email: 'techseller@vendo.com',
        passwordHash: 'password123',
        role: 'seller',
        approvalStatus: 'approved',
        sellerReputation: 4.8,
        sellerProfile: { storeName: 'Tech Giant', description: 'Best tech verified.', phone: '1112223333', address: { street: 'Tech St', city: 'Silicon', state: 'CA', zipCode: '90000', country: 'USA' } }
    },
    {
        name: 'Fashion Seller (Low Rep)',
        email: 'fashionseller@vendo.com',
        passwordHash: 'password123',
        role: 'seller',
        approvalStatus: 'approved',
        sellerReputation: 2.5,
        sellerProfile: { storeName: 'Fashion Fails', description: 'Cheap stuff.', phone: '4445556666', address: { street: 'Moda St', city: 'Milan', state: 'NY', zipCode: '10000', country: 'USA' } }
    },
    { name: 'Buyer Alice', email: 'alice@vendo.com', passwordHash: 'password123', role: 'buyer' },
    { name: 'Buyer Bob', email: 'bob@vendo.com', passwordHash: 'password123', role: 'buyer' },
    { name: 'Buyer Charlie', email: 'charlie@vendo.com', passwordHash: 'password123', role: 'buyer' },
    { name: 'Buyer David', email: 'david@vendo.com', passwordHash: 'password123', role: 'buyer' },
    { name: 'Buyer Eve', email: 'eve@vendo.com', passwordHash: 'password123', role: 'buyer' } // New user
];

const categoriesData = [
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Clothing', slug: 'clothing' },
    { name: 'Books', slug: 'books' }
];

const seedDB = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected!');

        console.log('Clearing existing data...');
        await Promise.all([
            User.deleteMany({}),
            Product.deleteMany({}),
            Category.deleteMany({}),
            Order.deleteMany({}),
            Rating.deleteMany({}),
            BlockchainLog.deleteMany({})
        ]);
        console.log('Data cleared.');

        // 1. Create Users
        console.log('Creating Users...');
        const createdUsers = [];
        for (const user of users) {
            // Hash password manually or rely on pre-save if implemented. 
            // Models/User.js usually has pre-save hash.
            // We need to use 'create' or 'save' instance to trigger hooks.
            const newUser = await User.create(user);
            createdUsers.push(newUser);
        }

        const admin = createdUsers.find(u => u.role === 'admin');
        const techSeller = createdUsers.find(u => u.email === 'techseller@vendo.com');
        const fashionSeller = createdUsers.find(u => u.email === 'fashionseller@vendo.com');
        const alice = createdUsers.find(u => u.email === 'alice@vendo.com');
        const bob = createdUsers.find(u => u.email === 'bob@vendo.com');
        const charlie = createdUsers.find(u => u.email === 'charlie@vendo.com');

        console.log(`Created ${createdUsers.length} users.`);

        // 2. Create Categories
        console.log('Creating Categories...');
        const createdCategories = await Category.insertMany(categoriesData);
        const electronicsCat = createdCategories.find(c => c.slug === 'electronics');
        const clothingCat = createdCategories.find(c => c.slug === 'clothing');

        // 3. Create Products
        console.log('Creating Products...');
        const productsData = [
            {
                title: 'High-End Laptop',
                description: 'Powerful laptop for developers.',
                price: 1500,
                categorySlug: 'electronics',
                image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=80',
                inventoryCount: 10,
                seller: techSeller,
                category: electronicsCat
            },
            {
                title: 'Wireless Headphones',
                description: 'Noise cancelling headphones.',
                price: 300,
                categorySlug: 'electronics',
                image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
                inventoryCount: 50,
                seller: techSeller, // Same seller
                category: electronicsCat
            },
            {
                title: 'Smart Watch',
                description: 'Track your fitness.',
                price: 250,
                categorySlug: 'electronics',
                image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
                inventoryCount: 20,
                seller: techSeller,
                category: electronicsCat
            },
            {
                title: 'Designer Jeans',
                description: 'Stylish denim jeans.',
                price: 100,
                categorySlug: 'clothing',
                image: 'https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?auto=format&fit=crop&w=400&q=80',
                inventoryCount: 30,
                seller: fashionSeller,
                category: clothingCat
            },
            {
                title: 'Cotton T-Shirt',
                description: 'Comfortable basic tee.',
                price: 25,
                categorySlug: 'clothing',
                image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&q=80',
                inventoryCount: 100,
                seller: fashionSeller,
                category: clothingCat
            }
        ];

        const createdProducts = [];
        for (const p of productsData) {
            const product = await Product.create({
                title: p.title,
                description: p.description,
                price: p.price,
                images: [p.image],
                inventoryCount: p.inventoryCount,
                categoryId: p.category._id,
                sellerId: p.seller._id,
                ratingAvg: 0,
                ratingCount: 0
            });
            createdProducts.push(product);
        }
        console.log(`Created ${createdProducts.length} products.`);

        const [laptop, headphones, smartwatch, jeans, tshirt] = createdProducts;

        // 4. Create Operations (Orders & Ratings) to mock Recommendations
        // SCENARIO: Alice and Bob have similar tastes (like Tech). Charlie likes Clothing.
        // We want to recommend 'smartwatch' to Alice because Bob liked it.

        const operations = [
            // Alice buys & rates Laptop (5 stars)
            { user: alice, product: laptop, rating: 5, comment: 'Amazing laptop!' },
            // Bob buys & rates Laptop (5 stars)
            { user: bob, product: laptop, rating: 5, comment: 'Great performance.' },

            // Bob buys & rates Headphones (4 stars)
            { user: bob, product: headphones, rating: 4, comment: 'Good sound.' },

            // Alice buys & rates Headphones (should be similar to Bob) -> 5 stars
            { user: alice, product: headphones, rating: 5, comment: 'Love these!' },

            // Bob buys & rates Smartwatch (5 stars)
            // Alice HAS NOT bought Smartwatch yet. This should be recommended to her.
            { user: bob, product: smartwatch, rating: 5, comment: 'Very useful.' },

            // Charlie buys & rates Jeans (5 stars)
            { user: charlie, product: jeans, rating: 5, comment: 'Perfect fit.' },
            // Charlie buys & rates Laptop (1 star) - Hates tech
            { user: charlie, product: laptop, rating: 1, comment: 'Too complicated.' }
        ];

        console.log('Creating Orders and Ratings...');

        for (const op of operations) {
            // 1. Create Order
            const order = await Order.create({
                userId: op.user._id,
                sellerId: op.product.sellerId,
                items: [{
                    productId: op.product._id,
                    quantity: 1,
                    unitPrice: op.product.price, // Renamed from price to unitPrice
                }],
                totalAmount: op.product.price,
                paymentMethod: 'card', // Changed from 'Card' to 'card'
                paymentStatus: 'paid',
                status: 'Delivered',
                shippingAddress: { // Added dummy address
                    name: op.user.name,
                    street: '123 Fake St',
                    city: 'Gotham',
                    state: 'NY',
                    zipCode: '10001',
                    phone: '555-0199'
                }
            });

            // Log purchase to simulated blockchain
            await logPurchase({
                orderId: order._id,
                userId: op.user._id,
                items: order.items,
                totalAmount: order.totalAmount
            });

            // 2. Create Rating
            const rating = await Rating.create({
                userId: op.user._id,
                productId: op.product._id,
                orderId: order._id, // Verification proof
                rating: op.rating,
                comment: op.comment
            });

            // Log rating to simulated blockchain
            await logRating({
                ratingId: rating._id,
                userId: op.user._id,
                productId: op.product._id,
                rating: op.rating
            });

            // Update product stats (usually handled by controller, but manually here for seed)
            const product = await Product.findById(op.product._id);
            const r = await Rating.find({ productId: op.product._id });
            product.ratingCount = r.length;
            product.ratingAvg = r.reduce((acc, item) => item.rating + acc, 0) / r.length;
            await product.save();
        }

        console.log('Database seeded successfully!');
        console.log('-----------------------------------');
        console.log('Credentials:');
        console.log('Admin: admin@vendo.com / password123');
        console.log('Seller (Tech): techseller@vendo.com / password123');
        console.log('Buyer (Alice): alice@vendo.com / password123');
        console.log('Buyer (Bob): bob@vendo.com / password123');
        console.log('-----------------------------------');
        console.log('Test Scenario for Recommendations:');
        console.log('Login as Alice. You should see "Smart Watch" recommended because Bob (similar user) liked it.');

        process.exit();
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDB();

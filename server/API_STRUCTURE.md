# API Structure & Documentation

Base URL: `http://localhost:5000/api`

## 🔐 Authentication
- `POST /auth/register` - Register a new user (Buyer, Seller)
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user profile

## 📦 Products
- `GET /products` - Get all products (supports pagination, search, filters)
- `GET /products/:id` - Get single product details
- `GET /categories` - Get all product categories
- `POST /products/:id/review` - [DEPRECATED] Use /ratings instead

## 🛒 Shopping
- `GET /cart` - Get user's cart
- `POST /cart` - Add/Update item in cart
- `DELETE /cart/:productId` - Remove item from cart
- `POST /checkout` - Place an order (Logs to blockchain)
- `GET /orders` - Get user's order history
- `PATCH /orders/:id/cancel` - Cancel an order

## ⭐ Ratings & Reviews (New)
- `POST /ratings` - Create a rating (Verified Buyers only, Immutable)
- `GET /ratings/product/:productId` - Get ratings for a specific product
- `GET /ratings/user` - Get current user's rating history
- `GET /ratings/can-rate/:productId` - Check if user is eligible to rate a product

## 🤖 Recommendations (New)
- `GET /recommendations` - Get personalized product recommendations (Collaborative Filtering)
- `GET /recommendations/category/:categoryId` - Get top products in a category
- `GET /recommendations/similar/:productId` - Get similar products

## 🏪 Seller Dashboard
- `GET /seller/products` - Get seller's products
- `POST /seller/products` - Create a new product (Images auto-upload to Cloudinary)
- `PUT /seller/products/:id` - Update a product
- `DELETE /seller/products/:id` - Delete a product
- `GET /seller/orders` - Get orders for seller's products
- `PATCH /seller/orders/:id/status` - Update order status (Shipped, Delivered)

## 👑 Admin
- `GET /admin/users` - Manage users
- `GET /admin/stats` - System statistics
- `PATCH /admin/users/:id/role` - Change user role

## 🔔 Notifications
- `GET /notifications` - Get user notifications
- `PATCH /notifications/:id/read` - Mark notification as read

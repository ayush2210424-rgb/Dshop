import express from 'express';
import {
  getSellerProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getSellerOrders,
  updateOrderStatus,
} from '../controllers/sellerController.js';
import { getSellerReturns, updateReturnStatus } from '../controllers/returnController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect, requireRole('seller', 'admin'));

router.get('/products', getSellerProducts);
router.post('/products', upload.array('images', 5), createProduct);
router.put('/products/:id', upload.array('images', 5), updateProduct);
router.delete('/products/:id', deleteProduct);
router.get('/orders', getSellerOrders);
router.patch('/orders/:id/status', updateOrderStatus);
router.get('/returns', getSellerReturns);
router.patch('/returns/:id/status', updateReturnStatus);

export default router;


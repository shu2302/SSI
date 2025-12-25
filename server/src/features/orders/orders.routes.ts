import { Router } from 'express';
import { ordersController } from './orders.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { adminAuthMiddleware } from '../../middleware/adminAuth.middleware';

const router = Router();

// GET /api/orders/:id - Get order by ID
router.get('/:id', (req, res) => ordersController.getOrderById(req, res));

// POST /api/orders - Create a new order
router.post('/', (req, res) => ordersController.createOrder(req, res));

// Admin routes
const adminRouter = Router();

// GET /api/admin/orders - Get all active orders (Admin only)
adminRouter.get(
  '/orders',
  authMiddleware,
  adminAuthMiddleware,
  (req, res) => ordersController.getActiveOrders(req, res)
);

// PATCH /api/admin/orders/:id/status - Update order status (Admin only)
adminRouter.patch(
  '/orders/:id/status',
  authMiddleware,
  adminAuthMiddleware,
  (req, res) => ordersController.updateOrderStatus(req, res)
);

// GET /api/admin/orders/summary - Get order summary for today or specific date (Admin only)
adminRouter.get(
  '/orders/summary',
  authMiddleware,
  adminAuthMiddleware,
  (req, res) => ordersController.getOrderSummary(req, res)
);

// GET /api/admin/orders/history - Get paginated order history (Admin only)
adminRouter.get(
  '/orders/history',
  authMiddleware,
  adminAuthMiddleware,
  (req, res) => ordersController.getOrderHistory(req, res)
);

export default router;
export { adminRouter };

import express from 'express';
import { body, param, query } from 'express-validator';
import {
  createOrder,
  getOrders,
  getOrder,
  updateOrder,
  cancelOrder,
  getOrderStats
} from '../controllers/orderController.js';
import { authenticate, isStaff, isOwnerOrStaff } from '../middleware/authMiddleware.js';

const router = express.Router();

// Validation rules
const createOrderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('At least one item is required'),
  body('items.*.productName')
    .trim()
    .notEmpty()
    .withMessage('Product name is required'),
  body('items.*.productUrl')
    .isURL()
    .withMessage('Valid product URL is required'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('items.*.unitPrice')
    .isFloat({ min: 0 })
    .withMessage('Unit price must be a positive number'),
  body('items.*.totalPrice')
    .isFloat({ min: 0 })
    .withMessage('Total price must be a positive number'),
  body('deliveryAddress.street')
    .trim()
    .notEmpty()
    .withMessage('Street address is required'),
  body('deliveryAddress.city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  body('deliveryAddress.province')
    .trim()
    .notEmpty()
    .withMessage('Province is required'),
  body('shippingMethod')
    .isIn(['air', 'sea', 'express'])
    .withMessage('Invalid shipping method')
];

const updateOrderValidation = [
  body('status')
    .optional()
    .isIn([
      'pending', 'confirmed', 'purchased', 'shipped_china',
      'in_transit', 'arrived_rwanda', 'customs_clearance',
      'ready_pickup', 'delivered', 'cancelled'
    ])
    .withMessage('Invalid status'),
  body('paymentStatus')
    .optional()
    .isIn(['pending', 'partial', 'paid', 'refunded'])
    .withMessage('Invalid payment status'),
  body('paymentMethod')
    .optional()
    .isIn(['mobile_money', 'bank_transfer', 'cash', 'card'])
    .withMessage('Invalid payment method')
];

const orderIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid order ID')
];

const getOrdersValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn([
      'pending', 'confirmed', 'purchased', 'shipped_china',
      'in_transit', 'arrived_rwanda', 'customs_clearance',
      'ready_pickup', 'delivered', 'cancelled'
    ])
    .withMessage('Invalid status filter')
];

// Routes
router.post('/', authenticate, createOrderValidation, createOrder);
router.get('/', authenticate, getOrdersValidation, getOrders);
router.get('/stats', authenticate, isStaff, getOrderStats);
router.get('/:id', authenticate, orderIdValidation, getOrder);
router.put('/:id', authenticate, isStaff, orderIdValidation, updateOrderValidation, updateOrder);
router.put('/:id/cancel', authenticate, orderIdValidation, cancelOrder);

export default router;
import express from 'express';
import { body, param, query } from 'express-validator';
import {
  getDashboard,
  getUsers,
  updateUser,
  deleteUser,
  getEmployees,
  createEmployee,
  updateEmployee,
  getSettings,
  updateSettings,
  getAnalytics,
  generateAnalytics
} from '../controllers/adminController.js';
import { authenticate, authorize, isStaff } from '../middleware/authMiddleware.js';

const router = express.Router();

// Validation rules
const updateUserValidation = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('role')
    .optional()
    .isIn(['customer', 'employee', 'admin'])
    .withMessage('Invalid role'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
];

const createEmployeeValidation = [
  body('userId')
    .isMongoId()
    .withMessage('Valid user ID is required'),
  body('department')
    .isIn(['operations', 'customer_service', 'logistics', 'finance', 'management'])
    .withMessage('Invalid department'),
  body('position')
    .trim()
    .notEmpty()
    .withMessage('Position is required'),
  body('permissions')
    .isArray()
    .withMessage('Permissions must be an array'),
  body('permissions.*')
    .isIn([
      'view_orders', 'edit_orders', 'delete_orders',
      'view_customers', 'edit_customers',
      'view_chats', 'respond_chats',
      'view_analytics', 'manage_employees', 'system_settings'
    ])
    .withMessage('Invalid permission')
];

const updateEmployeeValidation = [
  body('department')
    .optional()
    .isIn(['operations', 'customer_service', 'logistics', 'finance', 'management'])
    .withMessage('Invalid department'),
  body('position')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Position cannot be empty'),
  body('permissions')
    .optional()
    .isArray()
    .withMessage('Permissions must be an array'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
];

const updateSettingsValidation = [
  body('companyInfo.name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty'),
  body('companyInfo.email')
    .optional()
    .isEmail()
    .withMessage('Invalid company email'),
  body('pricing.serviceFeePercentage')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Service fee percentage must be between 0 and 100'),
  body('pricing.shippingRatePerKg')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Shipping rate must be a positive number'),
  body('currency.exchangeRates.USD')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('USD exchange rate must be a positive number')
];

const generateAnalyticsValidation = [
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
  body('type')
    .optional()
    .isIn(['daily', 'weekly', 'monthly'])
    .withMessage('Invalid analytics type')
];

const userIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid user ID')
];

const employeeIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid employee ID')
];

const getUsersValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('role')
    .optional()
    .isIn(['customer', 'employee', 'admin'])
    .withMessage('Invalid role filter'),
  query('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
];

const getEmployeesValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('department')
    .optional()
    .isIn(['operations', 'customer_service', 'logistics', 'finance', 'management'])
    .withMessage('Invalid department filter'),
  query('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
];

const getAnalyticsValidation = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid start date format'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid end date format'),
  query('type')
    .optional()
    .isIn(['daily', 'weekly', 'monthly'])
    .withMessage('Invalid analytics type')
];

// Dashboard routes
router.get('/dashboard', authenticate, isStaff, getDashboard);

// User management routes
router.get('/users', authenticate, isStaff, getUsersValidation, getUsers);
router.put('/users/:id', authenticate, authorize('admin'), userIdValidation, updateUserValidation, updateUser);
router.delete('/users/:id', authenticate, authorize('admin'), userIdValidation, deleteUser);

// Employee management routes
router.get('/employees', authenticate, isStaff, getEmployeesValidation, getEmployees);
router.post('/employees', authenticate, authorize('admin'), createEmployeeValidation, createEmployee);
router.put('/employees/:id', authenticate, authorize('admin'), employeeIdValidation, updateEmployeeValidation, updateEmployee);

// Settings routes - Mount admin-system settings routes
import settingsRoutes from '../../admin-system/backend/src/routes/settingsRoutes.js';
router.use('/settings', settingsRoutes);

// Analytics routes
router.get('/analytics', authenticate, isStaff, getAnalyticsValidation, getAnalytics);
router.post('/analytics/generate', authenticate, authorize('admin'), generateAnalyticsValidation, generateAnalytics);

export default router;
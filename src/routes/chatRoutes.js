import express from 'express';
import { body, param, query } from 'express-validator';
import {
  createChat,
  getChats,
  getChat,
  sendMessage,
  uploadChatFiles,
  updateChat,
  rateChat,
  getChatStats
} from '../controllers/chatController.js';
import { authenticate, isStaff } from '../middleware/authMiddleware.js';
import { uploadMultiple, processImages, handleUploadError } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Validation rules
const createChatValidation = [
  body('subject')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Subject must be between 5 and 200 characters'),
  body('chatType')
    .isIn(['order_support', 'general_inquiry', 'complaint'])
    .withMessage('Invalid chat type'),
  body('orderId')
    .optional()
    .isMongoId()
    .withMessage('Invalid order ID'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority'),
  body('initialMessage')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Initial message must be between 10 and 2000 characters')
];

const sendMessageValidation = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message content must be between 1 and 2000 characters'),
  body('messageType')
    .optional()
    .isIn(['text', 'image', 'file'])
    .withMessage('Invalid message type')
];

const updateChatValidation = [
  body('status')
    .optional()
    .isIn(['open', 'in_progress', 'resolved', 'closed'])
    .withMessage('Invalid status'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority'),
  body('assignedTo')
    .optional()
    .isMongoId()
    .withMessage('Invalid assigned user ID')
];

const rateChatValidation = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('feedback')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Feedback must not exceed 500 characters')
];

const chatIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid chat ID')
];

const getChatsValidation = [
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
    .isIn(['open', 'in_progress', 'resolved', 'closed'])
    .withMessage('Invalid status filter'),
  query('chatType')
    .optional()
    .isIn(['order_support', 'general_inquiry', 'complaint'])
    .withMessage('Invalid chat type filter'),
  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority filter')
];

// Routes
router.post('/', authenticate, createChatValidation, createChat);
router.get('/', authenticate, getChatsValidation, getChats);
router.get('/stats', authenticate, isStaff, getChatStats);
router.get('/:id', authenticate, chatIdValidation, getChat);
router.post('/:id/messages', authenticate, chatIdValidation, sendMessageValidation, sendMessage);
router.post('/:id/upload', 
  authenticate, 
  chatIdValidation,
  uploadMultiple('files', 5),
  handleUploadError,
  processImages,
  uploadChatFiles
);
router.put('/:id', authenticate, isStaff, chatIdValidation, updateChatValidation, updateChat);
router.post('/:id/rate', authenticate, chatIdValidation, rateChatValidation, rateChat);

export default router;
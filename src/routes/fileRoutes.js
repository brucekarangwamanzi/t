import express from 'express';
import { body, param, query } from 'express-validator';
import {
  uploadFiles,
  getFiles,
  getFile,
  downloadFile,
  updateFile,
  deleteFile,
  restoreFile,
  getFileStats,
  cleanupExpiredFiles
} from '../controllers/fileController.js';
import { authenticate, authorize, isStaff } from '../middleware/authMiddleware.js';
import { uploadMultiple, processImages, handleUploadError } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Validation rules
const updateFileValidation = [
  body('originalName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Original name must be between 1 and 255 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean'),
  body('relatedTo.model')
    .optional()
    .isIn(['Order', 'Chat', 'User', 'General'])
    .withMessage('Invalid related model'),
  body('relatedTo.id')
    .optional()
    .isMongoId()
    .withMessage('Invalid related ID')
];

const fileIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid file ID')
];

const getFilesValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('fileType')
    .optional()
    .isIn(['image', 'document', 'video', 'other'])
    .withMessage('Invalid file type filter'),
  query('relatedModel')
    .optional()
    .isIn(['Order', 'Chat', 'User', 'General'])
    .withMessage('Invalid related model filter'),
  query('relatedId')
    .optional()
    .isMongoId()
    .withMessage('Invalid related ID filter')
];

// Routes
router.post('/upload', 
  authenticate, 
  uploadMultiple('files', 10), 
  handleUploadError,
  processImages,
  uploadFiles
);

router.get('/', authenticate, getFilesValidation, getFiles);
router.get('/stats', authenticate, isStaff, getFileStats);
router.get('/:id', authenticate, fileIdValidation, getFile);
router.get('/:id/download', authenticate, fileIdValidation, downloadFile);

router.put('/:id', 
  authenticate, 
  fileIdValidation, 
  updateFileValidation, 
  updateFile
);

router.delete('/:id', authenticate, fileIdValidation, deleteFile);
router.post('/:id/restore', authenticate, authorize('admin'), fileIdValidation, restoreFile);

// Admin routes
router.post('/cleanup-expired', authenticate, authorize('admin'), cleanupExpiredFiles);

export default router;
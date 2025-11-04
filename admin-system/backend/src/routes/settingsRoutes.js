import express from 'express';
import { body } from 'express-validator';
import {
  getSettings,
  updateSettings,
  uploadHeroImages as uploadHeroImagesController,
  uploadHeroVideo as uploadHeroVideoController,
  uploadBackgroundImage as uploadBackgroundImageController,
  uploadLogo as uploadLogoController,
  deleteMedia,
  getBackupHistory,
  restoreBackup
} from '../controllers/settingsController.js';
import {
  authenticateAdmin,
  requirePermission,
  adminRateLimit
} from '../middleware/auth.js';
import {
  uploadHeroImages,
  uploadHeroVideo,
  uploadBackgroundImage,
  uploadLogo,
  handleUploadError
} from '../middleware/upload.js'

const router = express.Router();

// Validation rules - Made more lenient
const settingsValidation = [
  body('companyInfo.name')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Company name must not exceed 200 characters'),
  body('companyInfo.tagline')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Tagline must not exceed 500 characters'),
  body('companyInfo.description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description must not exceed 2000 characters'),
  body('companyInfo.email')
    .optional()
    .custom((value) => {
      if (value && value.trim() !== '') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(value)) {
          throw new Error('Please provide a valid email')
        }
      }
      return true
    }),
  body('companyInfo.phone')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Phone number must not exceed 50 characters'),
  body('theme.primaryColor')
    .optional()
    .custom((value) => {
      if (value && value.trim() !== '') {
        const colorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/
        if (!colorRegex.test(value)) {
          throw new Error('Primary color must be a valid hex color')
        }
      }
      return true
    }),
  body('theme.secondaryColor')
    .optional()
    .custom((value) => {
      if (value && value.trim() !== '') {
        const colorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/
        if (!colorRegex.test(value)) {
          throw new Error('Secondary color must be a valid hex color')
        }
      }
      return true
    }),
  body('seo.title')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('SEO title must not exceed 100 characters'),
  body('seo.description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('SEO description must not exceed 300 characters')
];

const heroVideoValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title must not exceed 100 characters'),
  body('subtitle')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Subtitle must not exceed 200 characters'),
  body('ctaText')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('CTA text must not exceed 50 characters'),
  body('ctaLink')
    .optional()
    .trim()
    .isURL()
    .withMessage('CTA link must be a valid URL')
];

// Apply rate limiting (more lenient for development)
router.use(adminRateLimit(15 * 60 * 1000, 1000)); // 1000 requests per 15 minutes

// All routes require authentication
router.use(authenticateAdmin);

// Settings routes
router.get('/', getSettings);
router.put('/', requirePermission('manage_settings'), settingsValidation, updateSettings);

// Media upload routes
router.post('/upload/hero-images',
  requirePermission('manage_media'),
  uploadHeroImages,
  handleUploadError,
  uploadHeroImagesController
);

router.post('/upload/hero-video',
  requirePermission('manage_media'),
  uploadHeroVideo,
  handleUploadError,
  heroVideoValidation,
  uploadHeroVideoController
);

router.post('/upload/background',
  requirePermission('manage_media'),
  uploadBackgroundImage,
  handleUploadError,
  uploadBackgroundImageController
);

router.post('/upload/logo',
  requirePermission('manage_media'),
  uploadLogo,
  handleUploadError,
  uploadLogoController
);

// Media management
router.delete('/media', requirePermission('manage_media'), deleteMedia);

// Backup and restore
router.get('/backups', requirePermission('manage_settings'), getBackupHistory);
router.post('/restore/:backupId', requirePermission('manage_settings'), restoreBackup);

export default router;
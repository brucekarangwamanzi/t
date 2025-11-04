import express from 'express'
import { body } from 'express-validator'
import { login, changePassword, getProfile, refreshToken, logout } from '../controllers/authController.js'
import { authenticateAdmin } from '../middleware/auth.js'

const router = express.Router()

// Login route
router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], login)

// Change password route (protected)
router.post('/change-password', authenticateAdmin, [
  body('currentPassword').optional().notEmpty().withMessage('Current password is required'),
  body('newPassword').notEmpty().withMessage('New password is required').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
], changePassword)

// Profile route (protected)
router.get('/profile', authenticateAdmin, getProfile)

// Refresh token route (protected)
router.post('/refresh-token', authenticateAdmin, refreshToken)

// Logout route
router.post('/logout', logout)

export default router

import express from 'express';
import authRoutes from './authRoutes.js';
import settingsRoutes from './settingsRoutes.js';

const router = express.Router();

// API version prefix
const API_VERSION = '/api/v1';

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Admin API is running',
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || '1.0.0'
  });
});

// Route handlers
router.use(`${API_VERSION}/auth`, authRoutes);
router.use(`${API_VERSION}/settings`, settingsRoutes);

// 404 handler for API routes
router.use(`${API_VERSION}/*`, (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    path: req.originalUrl
  });
});

export default router;
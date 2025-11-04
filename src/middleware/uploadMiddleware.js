import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure upload directories exist
const ensureUploadDirs = async () => {
  const uploadPath = process.env.UPLOAD_PATH || './uploads';
  const dirs = ['images', 'documents', 'temp'];
  
  for (const dir of dirs) {
    const fullPath = path.join(uploadPath, dir);
    try {
      await fs.access(fullPath);
    } catch {
      await fs.mkdir(fullPath, { recursive: true });
    }
  }
};

// Initialize upload directories
ensureUploadDirs();

// File filter function
const fileFilter = (req, file, cb) => {
  const allowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || 
    ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx', 'txt', 'csv', 'xlsx', 'ppt', 'pptx'];
  
  const fileExtension = file.originalname.split('.').pop().toLowerCase();
  
  if (allowedTypes.includes(fileExtension)) {
    cb(null, true);
  } else {
    cb(new Error(`File type .${fileExtension} is not allowed. Allowed types: ${allowedTypes.join(', ')}`), false);
  }
};

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    const isImage = file.mimetype.startsWith('image/');
    const subDir = isImage ? 'images' : 'documents';
    cb(null, path.join(uploadPath, subDir));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${extension}`);
  }
});

// Multer configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
    files: 10 // Maximum 10 files per request
  }
});

// Image processing middleware
export const processImages = async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next();
  }

  try {
    const processedFiles = [];

    for (const file of req.files) {
      if (file.mimetype.startsWith('image/')) {
        const uploadPath = process.env.UPLOAD_PATH || './uploads';
        const outputPath = path.join(uploadPath, 'images', `processed-${file.filename}`);
        
        // Process image with Sharp
        await sharp(file.path)
          .resize(1200, 1200, { 
            fit: 'inside',
            withoutEnlargement: true 
          })
          .jpeg({ quality: 85 })
          .toFile(outputPath);

        // Create thumbnail
        const thumbnailPath = path.join(uploadPath, 'images', `thumb-${file.filename}`);
        await sharp(file.path)
          .resize(300, 300, { 
            fit: 'cover' 
          })
          .jpeg({ quality: 80 })
          .toFile(thumbnailPath);

        // Remove original file
        await fs.unlink(file.path);

        // Update file info
        file.path = outputPath;
        file.filename = `processed-${file.filename}`;
        file.thumbnailPath = thumbnailPath;
      }

      processedFiles.push(file);
    }

    req.files = processedFiles;
    next();
  } catch (error) {
    console.error('Image processing error:', error);
    next(error);
  }
};

// Single file upload
export const uploadSingle = (fieldName) => upload.single(fieldName);

// Multiple files upload
export const uploadMultiple = (fieldName, maxCount = 5) => upload.array(fieldName, maxCount);

// Mixed fields upload
export const uploadFields = (fields) => upload.fields(fields);

// Error handling middleware for multer
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size allowed is ' + 
          (parseInt(process.env.MAX_FILE_SIZE) / (1024 * 1024)) + 'MB'
      });
    }
    
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum allowed is 10 files per request.'
      });
    }
    
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field name for file upload.'
      });
    }
  }

  if (error.message.includes('File type')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  next(error);
};

// Clean up temporary files
export const cleanupTempFiles = async (files) => {
  if (!files) return;
  
  const fileArray = Array.isArray(files) ? files : [files];
  
  for (const file of fileArray) {
    try {
      await fs.unlink(file.path);
    } catch (error) {
      console.error('Error cleaning up temp file:', error);
    }
  }
};

export default upload;
import { validationResult } from 'express-validator';
import FileUpload from '../models/FileUpload.js';
import { apiResponse, errorResponse, paginate, sanitizeFilename } from '../utils/helpers.js';
import { cleanupTempFiles } from '../middleware/uploadMiddleware.js';
import fs from 'fs/promises';
import path from 'path';

// Upload files
export const uploadFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return errorResponse(res, 'No files uploaded', 400);
    }

    const { relatedModel, relatedId } = req.body;
    const uploadedFiles = [];

    for (const file of req.files) {
      const fileUpload = new FileUpload({
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
        url: `/uploads/${file.mimetype.startsWith('image/') ? 'images' : 'documents'}/${file.filename}`,
        uploadedBy: req.user._id,
        relatedTo: relatedModel && relatedId ? {
          model: relatedModel,
          id: relatedId
        } : undefined,
        metadata: {
          width: file.width,
          height: file.height
        },
        cloudStorage: {
          provider: 'local'
        }
      });

      await fileUpload.save();
      uploadedFiles.push(fileUpload);
    }

    apiResponse(res, true, 'Files uploaded successfully', { 
      files: uploadedFiles 
    }, 201);

  } catch (error) {
    console.error('Upload files error:', error);
    
    // Cleanup uploaded files on error
    if (req.files) {
      await cleanupTempFiles(req.files);
    }
    
    errorResponse(res, 'Failed to upload files', 500);
  }
};

// Get files
export const getFiles = async (req, res) => {
  try {
    const { page, limit, fileType, relatedModel, relatedId, search } = req.query;
    const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

    // Build filter
    const filter = { isDeleted: false };
    
    // Role-based filtering
    if (req.user.role === 'customer') {
      filter.uploadedBy = req.user._id;
    }

    if (fileType) filter.fileType = fileType;
    if (relatedModel) filter['relatedTo.model'] = relatedModel;
    if (relatedId) filter['relatedTo.id'] = relatedId;
    
    if (search) {
      filter.$or = [
        { originalName: { $regex: search, $options: 'i' } },
        { filename: { $regex: search, $options: 'i' } }
      ];
    }

    const files = await FileUpload.find(filter)
      .populate('uploadedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await FileUpload.countDocuments(filter);

    apiResponse(res, true, 'Files retrieved successfully', {
      files,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    console.error('Get files error:', error);
    errorResponse(res, 'Failed to retrieve files', 500);
  }
};

// Get single file
export const getFile = async (req, res) => {
  try {
    const { id } = req.params;
    
    const filter = { _id: id, isDeleted: false };
    
    // Role-based access control
    if (req.user.role === 'customer') {
      filter.uploadedBy = req.user._id;
    }

    const file = await FileUpload.findOne(filter)
      .populate('uploadedBy', 'firstName lastName email');

    if (!file) {
      return errorResponse(res, 'File not found', 404);
    }

    apiResponse(res, true, 'File retrieved successfully', { file });

  } catch (error) {
    console.error('Get file error:', error);
    errorResponse(res, 'Failed to retrieve file', 500);
  }
};

// Download file
export const downloadFile = async (req, res) => {
  try {
    const { id } = req.params;
    
    const filter = { _id: id, isDeleted: false };
    
    // Role-based access control
    if (req.user.role === 'customer') {
      filter.uploadedBy = req.user._id;
    }

    const file = await FileUpload.findOne(filter);

    if (!file) {
      return errorResponse(res, 'File not found', 404);
    }

    // Check if file exists on disk
    try {
      await fs.access(file.path);
    } catch {
      return errorResponse(res, 'File not found on disk', 404);
    }

    // Set appropriate headers
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    res.setHeader('Content-Type', file.mimetype);
    
    // Send file
    res.sendFile(path.resolve(file.path));

  } catch (error) {
    console.error('Download file error:', error);
    errorResponse(res, 'Failed to download file', 500);
  }
};

// Update file metadata
export const updateFile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { id } = req.params;
    const { originalName, isPublic, relatedTo } = req.body;
    
    const filter = { _id: id, isDeleted: false };
    
    // Role-based access control
    if (req.user.role === 'customer') {
      filter.uploadedBy = req.user._id;
    }

    const updates = {};
    if (originalName) updates.originalName = sanitizeFilename(originalName);
    if (isPublic !== undefined) updates.isPublic = isPublic;
    if (relatedTo) updates.relatedTo = relatedTo;

    const file = await FileUpload.findOneAndUpdate(
      filter,
      updates,
      { new: true, runValidators: true }
    ).populate('uploadedBy', 'firstName lastName email');

    if (!file) {
      return errorResponse(res, 'File not found', 404);
    }

    apiResponse(res, true, 'File updated successfully', { file });

  } catch (error) {
    console.error('Update file error:', error);
    errorResponse(res, 'Failed to update file', 500);
  }
};

// Delete file
export const deleteFile = async (req, res) => {
  try {
    const { id } = req.params;
    const { permanent = false } = req.query;
    
    const filter = { _id: id };
    
    // Role-based access control
    if (req.user.role === 'customer') {
      filter.uploadedBy = req.user._id;
      filter.isDeleted = false; // Customers can only delete non-deleted files
    }

    const file = await FileUpload.findOne(filter);

    if (!file) {
      return errorResponse(res, 'File not found', 404);
    }

    if (permanent === 'true' && req.user.role === 'admin') {
      // Permanent deletion (admin only)
      try {
        await fs.unlink(file.path);
        
        // Delete thumbnail if exists
        if (file.thumbnailPath) {
          try {
            await fs.unlink(file.thumbnailPath);
          } catch (thumbError) {
            console.error('Failed to delete thumbnail:', thumbError);
          }
        }
      } catch (fsError) {
        console.error('Failed to delete file from disk:', fsError);
      }

      await FileUpload.findByIdAndDelete(id);
      apiResponse(res, true, 'File permanently deleted');
    } else {
      // Soft deletion
      await file.softDelete();
      apiResponse(res, true, 'File deleted successfully');
    }

  } catch (error) {
    console.error('Delete file error:', error);
    errorResponse(res, 'Failed to delete file', 500);
  }
};

// Restore deleted file (admin only)
export const restoreFile = async (req, res) => {
  try {
    const { id } = req.params;

    const file = await FileUpload.findOneAndUpdate(
      { _id: id, isDeleted: true },
      { 
        isDeleted: false,
        $unset: { deletedAt: 1 }
      },
      { new: true }
    ).populate('uploadedBy', 'firstName lastName email');

    if (!file) {
      return errorResponse(res, 'Deleted file not found', 404);
    }

    apiResponse(res, true, 'File restored successfully', { file });

  } catch (error) {
    console.error('Restore file error:', error);
    errorResponse(res, 'Failed to restore file', 500);
  }
};

// Get file statistics (admin only)
export const getFileStats = async (req, res) => {
  try {
    const stats = await FileUpload.aggregate([
      {
        $group: {
          _id: null,
          totalFiles: { $sum: 1 },
          totalSize: { $sum: '$size' },
          activeFiles: { $sum: { $cond: [{ $eq: ['$isDeleted', false] }, 1, 0] } },
          deletedFiles: { $sum: { $cond: [{ $eq: ['$isDeleted', true] }, 1, 0] } },
          fileTypeBreakdown: { $push: '$fileType' }
        }
      }
    ]);

    // File type counts
    const fileTypeCounts = await FileUpload.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$fileType', count: { $sum: 1 }, totalSize: { $sum: '$size' } } }
    ]);

    // Storage usage by user
    const userStorageUsage = await FileUpload.aggregate([
      { $match: { isDeleted: false } },
      { 
        $group: { 
          _id: '$uploadedBy', 
          fileCount: { $sum: 1 }, 
          totalSize: { $sum: '$size' } 
        } 
      },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { 
        $project: { 
          _id: 1, 
          fileCount: 1, 
          totalSize: 1, 
          userName: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
          userEmail: '$user.email'
        } 
      },
      { $sort: { totalSize: -1 } },
      { $limit: 10 }
    ]);

    const result = stats[0] || {
      totalFiles: 0,
      totalSize: 0,
      activeFiles: 0,
      deletedFiles: 0
    };

    result.fileTypeCounts = fileTypeCounts.reduce((acc, item) => {
      acc[item._id] = { count: item.count, totalSize: item.totalSize };
      return acc;
    }, {});

    result.topUsers = userStorageUsage;

    // Convert bytes to human readable format
    result.totalSizeFormatted = formatBytes(result.totalSize);

    apiResponse(res, true, 'File statistics retrieved successfully', result);

  } catch (error) {
    console.error('Get file stats error:', error);
    errorResponse(res, 'Failed to retrieve file statistics', 500);
  }
};

// Helper function to format bytes
const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// Cleanup expired files (should be run periodically)
export const cleanupExpiredFiles = async (req, res) => {
  try {
    const expiredFiles = await FileUpload.find({
      expiresAt: { $lt: new Date() },
      isDeleted: false
    });

    let deletedCount = 0;
    let errorCount = 0;

    for (const file of expiredFiles) {
      try {
        // Delete from disk
        await fs.unlink(file.path);
        
        // Delete thumbnail if exists
        if (file.thumbnailPath) {
          try {
            await fs.unlink(file.thumbnailPath);
          } catch (thumbError) {
            console.error('Failed to delete thumbnail:', thumbError);
          }
        }

        // Delete from database
        await FileUpload.findByIdAndDelete(file._id);
        deletedCount++;
      } catch (error) {
        console.error(`Failed to delete expired file ${file._id}:`, error);
        errorCount++;
      }
    }

    apiResponse(res, true, 'Expired files cleanup completed', {
      deletedCount,
      errorCount,
      totalExpired: expiredFiles.length
    });

  } catch (error) {
    console.error('Cleanup expired files error:', error);
    errorResponse(res, 'Failed to cleanup expired files', 500);
  }
};
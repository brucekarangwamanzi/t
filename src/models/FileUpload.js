import mongoose from 'mongoose';

const fileUploadSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  mimetype: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  path: {
    type: String,
    required: true
  },
  url: String,
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  relatedTo: {
    model: {
      type: String,
      enum: ['Order', 'Chat', 'User', 'General']
    },
    id: mongoose.Schema.Types.ObjectId
  },
  fileType: {
    type: String,
    enum: ['image', 'document', 'video', 'other'],
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  metadata: {
    width: Number,
    height: Number,
    duration: Number,
    pages: Number
  },
  cloudStorage: {
    provider: {
      type: String,
      enum: ['local', 's3', 'cloudinary']
    },
    publicId: String,
    cloudUrl: String
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  expiresAt: Date
}, {
  timestamps: true
});

// Index for cleanup of expired files
fileUploadSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Get file type from mimetype
fileUploadSchema.pre('save', function(next) {
  if (this.mimetype.startsWith('image/')) {
    this.fileType = 'image';
  } else if (this.mimetype.startsWith('video/')) {
    this.fileType = 'video';
  } else if (this.mimetype.includes('pdf') || this.mimetype.includes('document') || this.mimetype.includes('text')) {
    this.fileType = 'document';
  } else {
    this.fileType = 'other';
  }
  next();
});

// Soft delete method
fileUploadSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

export default mongoose.model('FileUpload', fileUploadSchema);
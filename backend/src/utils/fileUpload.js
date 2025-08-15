const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
const { AppError } = require('../middleware/errorHandler');

// Configure storage
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join('uploads', req.uploadType || 'general');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  }
});

// File type validation
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    image: ['image/jpeg', 'image/png', 'image/gif'],
    document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    video: ['video/mp4', 'video/mpeg', 'video/quicktime'],
    audio: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
    archive: ['application/zip', 'application/x-rar-compressed'],
    spreadsheet: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    presentation: ['application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation']
  };

  const maxSizes = {
    image: 5 * 1024 * 1024, // 5MB
    document: 10 * 1024 * 1024, // 10MB
    video: 100 * 1024 * 1024, // 100MB
    audio: 20 * 1024 * 1024, // 20MB
    archive: 50 * 1024 * 1024, // 50MB
    spreadsheet: 10 * 1024 * 1024, // 10MB
    presentation: 20 * 1024 * 1024 // 20MB
  };

  const fileType = Object.keys(allowedTypes).find(type => 
    allowedTypes[type].includes(file.mimetype)
  );

  if (!fileType) {
    return cb(new AppError('Invalid file type', 400), false);
  }

  if (file.size > maxSizes[fileType]) {
    return cb(new AppError(`File size exceeds maximum limit for ${fileType}`, 400), false);
  }

  cb(null, true);
};

// Create multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB global limit
  }
});

// Middleware to handle file upload errors
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('File size exceeds maximum limit', 400));
    }
    return next(new AppError(error.message, 400));
  }
  next(error);
};

// Helper function to delete files
const deleteFiles = async (files) => {
  if (!files) return;
  
  const fileArray = Array.isArray(files) ? files : [files];
  
  for (const file of fileArray) {
    try {
      if (typeof file === 'string') {
        await fs.unlink(file);
      } else if (file.path) {
        await fs.unlink(file.path);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }
};

// Helper function to get file metadata
const getFileMetadata = (file) => {
  return {
    filename: file.filename,
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    path: file.path,
    url: `/uploads/${file.filename}`
  };
};

module.exports = {
  upload,
  handleUploadError,
  deleteFiles,
  getFileMetadata
}; 
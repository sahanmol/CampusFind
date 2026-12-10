import express from 'express';
import multer from 'multer';
import cloudinary from '../config/cloudinary.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

// Configure Multer with memory storage
const storage = multer.memoryStorage();

// File filter for jpeg, jpg, png, and webp
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only JPEG, JPG, PNG, and WEBP images are supported.'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter
});

// @desc    Upload image strictly to Cloudinary
// @route   POST /api/upload
// @access  Private
router.post('/', protect, uploadLimiter, (req, res, next) => {
  upload.single('image')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'Image size exceeds 5MB limit.' });
      }
      return res.status(400).json({ success: false, message: err.message });
    } else if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }

    try {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'campus-lost-found',
          resource_type: 'image'
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            return res.status(500).json({
              success: false,
              message: 'Failed to upload image. Please try again.'
            });
          }

          return res.status(200).json({
            success: true,
            message: 'Image uploaded successfully',
            url: result.secure_url,
            public_id: result.public_id
          });
        }
      );

      uploadStream.end(req.file.buffer);
    } catch (uploadErr) {
      console.error('Cloudinary stream error:', uploadErr);
      return res.status(500).json({
        success: false,
        message: 'Failed to upload image. Please try again.'
      });
    }
  });
});

export default router;

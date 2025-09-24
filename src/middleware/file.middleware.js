import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import ApiError from '../utils/ApiError.js';

// Ensure upload directory exists (absolute path)
const uploadDir = path.join(process.cwd(), 'public', 'avatar');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Engine with Unique, Sanitized Filename
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_\-\.]/gi, '')
      .toLowerCase()
      .slice(0, 50);
    const random = crypto.randomBytes(6).toString('hex');
    cb(null, `${baseName}_${Date.now()}_${random}${ext}`);
  },
});

// File Filter for Images (mimetype + ext)
const allowedMime = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const allowedExt = ['.jpg', '.jpeg', '.png', '.webp'];
function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedMime.includes(file.mimetype) && allowedExt.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only jpg, jpeg, png, webp images are allowed'), false);
  }
}

// Multer limits: 1MB file size
const limits = { fileSize: 1 * 1024 * 1024 };

const upload = multer({ storage, fileFilter, limits });

// Wrap upload.single to convert Multer errors to ApiError
export function handleAvatarUpload(req, res, next) {
  upload.single('avatar')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        return next(new ApiError(400, err.message));
      }
      return next(new ApiError(400, err.message));
    }
    next();
  });
}

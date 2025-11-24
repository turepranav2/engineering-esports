import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import path from 'path';
import { env } from '../config/env';
import { AppError } from './error.middleware';

// Configure Cloudinary
cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

// Configure Cloudinary Storage for different types
const createStorage = (folder: string) => new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: `engineers-esports/${folder}`,
    resource_type: 'auto',
    allowed_formats: ['jpeg', 'jpg', 'png', 'gif', 'webp'],
  } as any,
});

// Storage for posters
const posterStorage = createStorage('posters');
// Storage for team member photos
const teamPhotoStorage = createStorage('team-photos');

// File filter
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new AppError(400, 'Only image files are allowed (jpeg, jpg, png, gif, webp)') as any);
  }
};

// Upload middleware for posters
export const cloudinaryUpload = multer({
  storage: posterStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB for Cloudinary
  },
  fileFilter: fileFilter,
});

// Upload middleware for team photos
export const cloudinaryUploadTeam = multer({
  storage: teamPhotoStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB for Cloudinary
  },
  fileFilter: fileFilter,
});

export { cloudinary };

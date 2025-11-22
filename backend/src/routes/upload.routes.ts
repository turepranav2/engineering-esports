import { Router } from 'express';
import { uploadFile } from '../controllers/upload.controller';
import { cloudinaryUpload } from '../middleware/cloudinary.middleware';

const router = Router();

// Upload file to Cloudinary (no authentication required for initial demo)
router.post('/', cloudinaryUpload.single('photo'), uploadFile);

export default router;


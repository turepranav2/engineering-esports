import { Router } from 'express';
import { uploadFile } from '../controllers/upload.controller';
import { cloudinaryUpload, cloudinaryUploadTeam } from '../middleware/cloudinary.middleware';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Upload file to Cloudinary (protected route)
// Default upload (for posters/events)
router.post('/', authenticate, cloudinaryUpload.single('photo'), uploadFile);

// Upload for team member photos
router.post('/team', authenticate, cloudinaryUploadTeam.single('photo'), uploadFile);

export default router;


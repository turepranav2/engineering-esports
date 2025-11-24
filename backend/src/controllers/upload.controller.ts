import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../middleware/error.middleware';

export const uploadFile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      const response: ApiResponse = {
        success: false,
        error: 'No file uploaded',
      };
      res.status(400).json(response);
      return;
    }

    // req.file is provided by Cloudinary storage middleware
    // It contains the secure_url from Cloudinary
    const fileUrl = (req.file as any).secure_url || (req.file as any).path;
    const response: ApiResponse = {
      success: true,
      data: {
        url: fileUrl,
        filename: req.file.originalname,
        size: req.file.size,
        cloudinaryPublicId: (req.file as any).public_id,
      },
      message: 'File uploaded successfully',
    };
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};


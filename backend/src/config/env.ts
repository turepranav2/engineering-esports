import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const env = {
  // Server
  PORT: parseInt(process.env.PORT || '3000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',

  // Database
  DATABASE_URL: process.env.DATABASE_URL || '',

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',

  // Cashfree Payment Gateway
  CASHFREE_CLIENT_ID: process.env.CASHFREE_CLIENT_ID || '',
  CASHFREE_CLIENT_SECRET: process.env.CASHFREE_CLIENT_SECRET || '',
  CASHFREE_MODE: process.env.CASHFREE_MODE || 'TEST',

  // Frontend
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:8080',
  BACKEND_URL: process.env.BACKEND_URL || process.env.FRONTEND_URL || 'http://localhost:3000',

  // Uploads
  UPLOAD_DIR: process.env.UPLOAD_DIR || path.resolve(__dirname, '..', '..', 'uploads'),

  // Email (for future use)
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
};

// Validate required environment variables
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.warn(`⚠️  Warning: ${envVar} is not set`);
  }
}


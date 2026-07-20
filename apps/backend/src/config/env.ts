import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

export const env = {
  PORT: parseInt(process.env.PORT || '5050', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: parseInt(process.env.DB_PORT || '5432', 10),
  DB_USER: process.env.DB_USER || process.env.POSTGRES_USER || 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD || process.env.POSTGRES_PASSWORD || 'postgres',
  DB_NAME: process.env.DB_NAME || process.env.POSTGRES_DB || 'carcare',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'secret',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'refresh_secret',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@carcare.com',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'Admin@1234',
  SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
  SMTP_USER: process.env.SMTP_USER || 'sahilvadia7776@gmail.com', 
  SMTP_PASS: process.env.SMTP_PASS || 'niikjcrozlnzhrjp',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
};

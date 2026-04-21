import 'dotenv/config';

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optional(name, fallback) {
  return process.env[name] ?? fallback;
}

export const env = {
  nodeEnv: optional('NODE_ENV', 'development'),
  port: Number(optional('PORT', '4000')),
  mongodbUri: required('MONGODB_URI'),

  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET'),
    refreshSecret: required('JWT_REFRESH_SECRET'),
    accessExpiresIn: optional('JWT_ACCESS_EXPIRES_IN', '15m'),
    refreshExpiresIn: optional('JWT_REFRESH_EXPIRES_IN', '7d'),
    cookieDomain: optional('COOKIE_DOMAIN', ''),
  },

  cloudinary: {
    cloudName: optional('CLOUDINARY_CLOUD_NAME', ''),
    apiKey: optional('CLOUDINARY_API_KEY', ''),
    apiSecret: optional('CLOUDINARY_API_SECRET', ''),
  },

  cors: {
    portalUrl: optional('PORTAL_URL', 'http://localhost:3000'),
    storeUrl: optional('STORE_URL', 'http://localhost:3001'),
  },

  seed: {
    adminEmail: optional('SEED_ADMIN_EMAIL', 'admin@menucard.app'),
    adminPassword: optional('SEED_ADMIN_PASSWORD', 'ChangeMe!123'),
    adminName: optional('SEED_ADMIN_NAME', 'Super Admin'),
  },
};

export const isProd = env.nodeEnv === 'production';

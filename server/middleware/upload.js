const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOADS_DIR = path.join(__dirname, '../uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// STORAGE LAYER INTERFACE
// This is designed in a modular way. By changing this config, you can switch between
// local storage, Cloudinary, or AWS S3.
const STORAGE_PROVIDER = process.env.STORAGE_PROVIDER || 'local'; // 'local' | 's3' | 'cloudinary'

let storage;

if (STORAGE_PROVIDER === 's3') {
  // FUTURE EXTENSION: AWS S3 Storage Integration
  // const multerS3 = require('multer-s3');
  // const { S3Client } = require('@aws-sdk/client-s3');
  // const s3 = new S3Client({ region: process.env.AWS_REGION });
  // storage = multerS3({
  //   s3: s3,
  //   bucket: process.env.AWS_S3_BUCKET_NAME,
  //   acl: 'public-read',
  //   metadata: (req, file, cb) => { cb(null, { fieldName: file.fieldname }); },
  //   key: (req, file, cb) => { cb(null, `artwork-${Date.now()}${path.extname(file.originalname)}`); }
  // });
  console.log('☁️ Storage Provider Configured: AWS S3 (Stubbed, defaulting to Local Uploads)');
  // Fallback to local storage for local development/running
  storage = multer.diskStorage({
    destination: (req, file, cb) => { cb(null, UPLOADS_DIR); },
    filename: (req, file, cb) => { cb(null, `artwork-${Date.now()}-${file.originalname}`); }
  });
} else if (STORAGE_PROVIDER === 'cloudinary') {
  // FUTURE EXTENSION: Cloudinary Storage Integration
  // const { CloudinaryStorage } = require('multer-storage-cloudinary');
  // const cloudinary = require('cloudinary').v2;
  // cloudinary.config({ cloud_name: process.env.CLOUDINARY_NAME, api_key: process.env.CLOUDINARY_KEY, api_secret: process.env.CLOUDINARY_SECRET });
  // storage = new CloudinaryStorage({ cloudinary: cloudinary, params: { folder: 'printarcus-artwork', allowed_formats: ['jpg', 'png', 'pdf', 'svg', 'psd', 'ai'] } });
  console.log('☁️ Storage Provider Configured: Cloudinary (Stubbed, defaulting to Local Uploads)');
  storage = multer.diskStorage({
    destination: (req, file, cb) => { cb(null, UPLOADS_DIR); },
    filename: (req, file, cb) => { cb(null, `artwork-${Date.now()}-${file.originalname}`); }
  });
} else {
  // DEFAULT: Local Storage
  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
      // Use clean filenames to prevent path issues
      const cleanName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
      cb(null, `artwork-${Date.now()}-${cleanName}`);
    }
  });
}

// File filter validation
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.png', '.jpg', '.jpeg', '.svg', '.psd', '.ai'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed formats: ${allowedExtensions.join(', ')}`), false);
  }
};

// Limit uploads to 50MB (50 * 1024 * 1024 bytes)
const limits = {
  fileSize: 50 * 1024 * 1024
};

const upload = multer({
  storage,
  fileFilter,
  limits
});

module.exports = upload;

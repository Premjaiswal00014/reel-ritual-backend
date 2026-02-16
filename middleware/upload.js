const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = 'uploads/';
    
    if (file.fieldname === 'video') {
      folder += 'reels/';
    } else if (file.fieldname === 'thumbnail') {
      folder += 'thumbnails/';
    } else if (file.fieldname === 'reference') {
      folder += 'references/';
    } else if (file.fieldname === 'photos') {
      folder += 'photos/';
    } else if (file.fieldname === 'videos') {
      folder += 'videos/';
    }
    
    cb(null, path.join(__dirname, '../' + folder));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = {
    video: ['video/mp4', 'video/quicktime', 'video/x-msvideo'],
    thumbnail: ['image/jpeg', 'image/png', 'image/webp'],
    reference: ['application/pdf', 'image/jpeg', 'image/png', 'video/mp4'],
    photos: ['image/jpeg', 'image/png', 'image/webp'],
    videos: ['video/mp4', 'video/quicktime', 'video/x-msvideo']
  };

  if (allowedMimes[file.fieldname]?.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type for ${file.fieldname}`), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB
  }
});

module.exports = upload;

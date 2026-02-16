const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folder = "reel-ritual";

    if (file.fieldname === "video") {
      folder = "reel-ritual/reels";
      return {
        folder: folder,
        resource_type: "video",
      };
    } else {
      folder = "reel-ritual/images";
      return {
        folder: folder,
        resource_type: "image",
      };
    }
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 500 * 1024 * 1024,
  },
});

module.exports = upload;

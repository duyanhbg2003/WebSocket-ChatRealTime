const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let uploadPath;

        // Nếu là avatar, tạo folder theo userId
        if (file.fieldname === 'avatar') {
            const userId = req.session.user.id; // lấy từ session
            uploadPath = path.join(__dirname, '../resources/public/uploads/avatar', userId);
        }
        // Feed
        else if (req.uploadType === 'feed') {
            uploadPath = path.join(__dirname, '../resources/public/uploads/feed');
        }
        // Media (image/video)
        else if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
            uploadPath = path.join(__dirname, '../resources/public/uploads/media');
        }
        // Files khác
        else {
            uploadPath = path.join(__dirname, '../resources/public/uploads/files');
        }

        // Tạo folder nếu chưa có
        fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 20 * 1024 * 1024 } // 20MB
});

module.exports = upload;

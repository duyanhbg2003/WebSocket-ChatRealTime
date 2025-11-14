const path = require('path');

class uploadController {
    handleUpload(req, res) {
        try {
            // console.log('📥 Bắt đầu upload...');

            if (!req.files || req.files.length === 0) {
                // console.log('⚠️ Không có file nào được gửi lên');
                return res.status(400).json({ success: false, message: 'Không có file nào được tải lên.' });
            }

            // console.log('📦 File nhận được:', req.files);

            const files = req.files.map(f => ({
                filename: f.originalname,
                url: `/uploads/${path.basename(f.destination)}/${f.filename}`,
                mimetype: f.mimetype,
            }));

            // console.log('✅ Upload thành công!');
            return res.json({ success: true, files });

        } catch (error) {
            console.error('❌ Upload error:', error);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tải file.', error });
        }
    }
}

module.exports = new uploadController();

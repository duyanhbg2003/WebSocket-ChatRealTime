const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');
const uploadController = require('../app/controller/uploadController');

// ⚠️ Route upload — không cần express.json() hay urlencoded ở đây
router.post('/', upload.array('files', 10), uploadController.handleUpload);

module.exports = router;

const express = require('express');
const router = express.Router();
const feedController = require('../app/controller/feedController');
const upload = require('../middleware/uploadMiddleware');

// Middleware nhỏ để set uploadType
router.use('/create', (req, res, next) => {
    req.uploadType = 'feed';
    next();
});

router.get('/', feedController.index);
router.post('/create', upload.single('feedImage'), feedController.create);

router.post('/createComment', feedController.createComment);

// 🗑️ Xoá bài viết (trả JSON)
router.delete('/delete/:id', feedController.deleteFeed);


module.exports = router;

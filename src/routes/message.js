const express = require('express')
const router = express.Router()
const path = require('path');

const messageController = require('../app/controller/messageController')
const upload = require('../middleware/uploadMiddleware');

router.get('/form', messageController.index)

router.get('/chat/:friendId', messageController.chatWithFriend); // 🔹 route mới



module.exports = router
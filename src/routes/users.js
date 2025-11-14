const express = require('express')
const router = express.Router()

const usersController = require('../app/controller/usersController')
const upload = require('../middleware/uploadMiddleware');

// trả về form đăng ký
router.get('/register', usersController.register)

// thực hiện đăng ký
router.post('/register', usersController.registerCreate)

//trả về form đăng nhập
router.get('/login', usersController.login)

//thực hiện đăng nhập
router.post('/login', usersController.loginHandle)
//thực hiện đăng xuất
router.post('/logout', usersController.logout)
//thực hiện search
router.get('/search', usersController.search)

router.get('/profile', usersController.profile)

router.post('/update/:id', upload.single('avatar'), usersController.updateProfile);


module.exports = router
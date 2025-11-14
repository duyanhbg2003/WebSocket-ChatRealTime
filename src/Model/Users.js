const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Định nghĩa Schema cho User
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Tên đăng nhập là bắt buộc'],
        unique: true,
        trim: true,
        minlength: 3
    },
    phone: {
        type: String,
        required: [true, 'Số điện thoại là bắt buộc'],
        unique: true,
        match: /^[0-9]{9,12}$/ // chỉ chấp nhận 9-12 chữ số
    },
    password: {
        type: String,
        required: [true, 'Mật khẩu là bắt buộc'],
        minlength: 6
    },
    avatar: { type: String, default: '/images/default.jpg' },
    createdAt: {
        type: Date,
        default: Date.now
    },
    isOnline: {
        type: Boolean,
        default: false
    },
    lastActive: {
        type: Date,
        default: Date.now
    }

});

// Mã hoá mật khẩu trước khi lưu
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

// So sánh mật khẩu khi đăng nhập
userSchema.methods.comparePassword = async function (passwordInput) {
    return await bcrypt.compare(passwordInput, this.password);
};

// Xuất model
module.exports = mongoose.model('User', userSchema);

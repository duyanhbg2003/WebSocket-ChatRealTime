const User = require('../../Model/Users');
const bcrypt = require('bcrypt');

class UsersController {
    register(req, res) {
        res.render('users/register')
    }

    async registerCreate(req, res) {
        try {
            const { username, phone, password } = req.body;

            // Kiểm tra trùng username/phone
            const existing = await User.findOne({ $or: [{ username }, { phone }] });
            if (existing) return res.status(400).send('Tên đăng nhập hoặc SĐT đã tồn tại');

            // Tạo user mới
            const newUser = new User({ username, phone, password });
            await newUser.save();

            res.redirect('/users/login');
        } catch (err) {
            console.error(err);
            res.status(500).send('Lỗi server');
        }
    }
    login(req, res) {
        res.render('users/login')
    }
    async loginHandle(req, res) {
        try {
            const { phone, password } = req.body;

            // tìm user theo username
            const user = await User.findOne({ phone });
            if (!user) {
                return res.send('Tài khoản không tồn tại');
            }

            // so sánh mật khẩu
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.send('Sai mật khẩu');
            }
            // ✅ Lưu session
            req.session.user = {
                id: user._id,
                username: user.username,
                avatar: user.avatar || '/images/default.jpg' // nếu avatar rỗng thì dùng mặc định
            };


            // ✅ đăng nhập thành công
            res.redirect('/feed')
        } catch (error) {
            console.error(error);
            res.status(500).send('Lỗi server');
        }
    }
    logout(req, res) {
        req.session.destroy(err => {
            if (err) {
                console.error(err);
                return res.status(500).send('Lỗi khi đăng xuất');
            }
            res.redirect('/');
        })
    }
    async search(req, res) {
        try {
            const { phone } = req.query;

            if (!phone) {
                return res.status(400).json({ message: 'Thiếu số điện thoại' });
            }

            const user = await User.findOne({ phone });

            if (!user) {
                return res.json({ found: false });
            }

            res.json({
                found: true,
                _id: user._id,       // quan trọng
                username: user.username,
                phone: user.phone,
                avatar: user.avatar || '/images/default.jpg'
            })
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Lỗi server' });
        }
    }
    async profile(req, res) {
        try {
            // Kiểm tra đã đăng nhập chưa
            if (!req.session.user) {
                return res.redirect('/users/login');
            }

            const userId = req.session.user.id;

            // Lấy thông tin user từ DB
            const userFromDB = await User.findById(userId).lean();

            if (!userFromDB) {
                return res.status(404).send('User không tồn tại');
            }

            // Nếu avatar chưa có, đặt mặc định
            if (!userFromDB.avatar) {
                userFromDB.avatar = '/images/default.jpg';
            }

            // hiển thị message cập nhật thành công
            const message = req.session.successMessage;
            delete req.session.successMessage;

            // Render template profile, truyền user
            res.render('users/profile', { user: userFromDB, message });
        } catch (error) {
            console.error('Lỗi khi load profile:', error);
            res.status(500).send('Lỗi tải profile');
        }

    }
    async updateProfile(req, res) {
        try {
            if (!req.session.user) {
                return res.redirect('/users/login');
            }

            const userId = req.session.user.id; // đảm bảo chỉ sửa user hiện tại
            // console.log(userId)

            // Lấy dữ liệu từ form
            const { username, phone, currentPassword, newPassword } = req.body;
            const avatar = req.file ? `/uploads/avatar/${req.session.user.id}/${req.file.filename}` : undefined;



            // Lấy user từ DB
            const user = await User.findById(userId);

            if (!user) {
                return res.status(404).send('User không tồn tại');
            }

            // Cập nhật avatar nếu có
            if (avatar) user.avatar = avatar;

            // Cập nhật username và phone nếu có
            if (username) user.username = username;
            if (phone) user.phone = phone;

            // Cập nhật password nếu nhập
            if (currentPassword && newPassword) {
                const isMatch = await user.comparePassword(currentPassword);
                if (!isMatch) {
                    return res.status(400).send('Mật khẩu hiện tại không đúng');
                }
                user.password = newPassword; // sẽ được hash trong pre-save hook
            }

            await user.save();

            // Cập nhật session
            req.session.user.username = user.username;
            req.session.user.avatar = user.avatar;
            req.session.successMessage = 'Cập nhật hồ sơ thành công!';
            res.redirect('/users/profile');
        } catch (error) {
            console.error('Lỗi cập nhật profile:', error);
            res.status(500).send('Lỗi cập nhật profile');
        }
    }
}


module.exports = new UsersController
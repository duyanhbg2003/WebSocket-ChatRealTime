const User = require('../../Model/Users');
const Feed = require('../../Model/Feed');
const Comment = require('../../Model/Comment');

class feedController {
    async index(req, res) {
        try {
            if (!req.session.user) return res.redirect('/users/login');
            const user = req.session.user;

            const feeds = await Feed.find()
                .populate('user', 'username avatar')
                .sort({ createdAt: -1 })
                .lean();

            for (let feed of feeds) {
                // ✅ Gắn cờ isOwner
                feed.isOwner = feed.user._id.toString() === user.id.toString();
                const comments = await Comment.find({ feedId: feed._id })
                    .populate('userId', 'username avatar')
                    .sort({ createdAt: 1 })
                    .lean();

                feed.comments = comments.map(c => ({
                    _id: c._id,
                    content: c.content,
                    user: {
                        username: c.userId.username,
                        avatar: c.userId.avatar
                    }
                }));
            }

            res.render('feed/feed', { user, feeds });
        } catch (error) {
            console.error('Lỗi tải feed:', error);
            res.status(500).send('Lỗi tải bảng tin');
        }
    }

    // 🟢 ĐĂNG BÀI — thêm socket emit
    async create(req, res) {
        try {
            const io = req.app.get('io');
            const user = req.session.user;
            if (!user) return res.status(401).json({ success: false });

            const { content } = req.body;
            const imageUrl = req.file ? `/uploads/feed/${req.file.filename}` : '';

            const newFeed = new Feed({ user: user.id, content, imageUrl });
            await newFeed.save();
            const populatedFeed = await newFeed.populate('user', 'username avatar');

            // Phát realtime cho tất cả người dùng
            io.emit('newFeed', populatedFeed);

            res.json({ success: true, feed: populatedFeed });
        } catch (error) {
            console.error('Lỗi đăng bài:', error);
            res.status(500).json({ success: false });
        }
    }

    // 🟡 BÌNH LUẬN — thêm socket emit
    async createComment(req, res) {
        try {
            const io = req.app.get('io');
            const { feedId, content } = req.body;
            const user = req.session.user;
            if (!user) return res.status(401).json({ error: 'Cần đăng nhập' });

            const newComment = new Comment({ feedId, userId: user.id, content });
            await newComment.save();

            const allComments = await Comment.find({ feedId })
                .populate('userId', 'username avatar')
                .sort({ createdAt: 1 })
                .lean();

            const formattedComments = allComments.map(c => ({
                _id: c._id,
                content: c.content,
                user: {
                    username: c.userId.username,
                    avatar: c.userId.avatar
                }
            }));

            // Phát realtime cho tất cả (hoặc chỉ room bài viết nếu bạn muốn)
            io.emit('newComment', { feedId, comments: formattedComments });

            return res.json({ comments: formattedComments });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Lỗi server' });
        }
    }

    async deleteFeed(req, res) {
        try {
            const feedId = req.params.id;
            const userId = req.session.user.id;

            const feed = await Feed.findById(feedId);
            if (!feed) return res.status(404).json({ message: 'Bài viết không tồn tại' });

            // ✅ Sửa đúng trường là feed.user
            if (feed.user.toString() !== userId.toString())
                return res.status(403).json({ message: 'Bạn không có quyền xoá bài viết này' });

            // ✅ Xoá ảnh nếu có
            if (feed.imageUrl) {
                const path = require('path');
                const fs = require('fs');
                const imgPath = path.join(__dirname, '../../resources/public', feed.imageUrl);
                if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
            }

            // ✅ Xoá comment liên quan
            await Comment.deleteMany({ feedId });

            // ✅ Xoá bài viết
            await Feed.deleteOne({ _id: feedId });

            return res.json({ message: 'Xoá bài viết thành công' });
        } catch (err) {
            console.error('❌ Lỗi khi xoá bài viết:', err);
            return res.status(500).json({ message: 'Lỗi server' });
        }
    }


}

module.exports = new feedController();

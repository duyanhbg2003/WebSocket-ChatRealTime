const User = require('../../Model/Users');
const Conversation = require('../../Model/Conversation');
const Message = require('../../Model/Message');
class MessageController {
    async index(req, res) {
        try {
            if (!req.session.user) {
                return res.redirect('/users/login');
            }
            const user = req.session.user;

            // Lấy tất cả conversation mà user tham gia
            const conversations = await Conversation.find({
                members: user.id
            })
                .sort({ updatedAt: -1 }) // sắp xếp theo tin nhắn gần nhất
                .lean();

            // Lấy danh sách friends kèm lastMessage
            const friends = await Promise.all(
                conversations.map(async (conv) => {
                    // chuyển tất cả id sang chuỗi để so sánh an toàn
                    const friendId = conv.members
                        .map(id => id.toString())
                        .find(id => id !== user.id.toString());

                    if (!friendId) return null;

                    const friend = await User.findById(friendId).select('username avatar').lean();
                    if (!friend) return null; // tránh lỗi khi user bị xóa

                    return {
                        _id: friend._id,
                        username: friend.username,
                        avatar: friend.avatar,
                        lastMessage: conv.lastMessage || ''
                    };
                })
            );

            // Lọc bỏ các giá trị null
            const validFriends = friends.filter(Boolean);

            res.render('message/form', { user, friends: validFriends });

        } catch (error) {
            console.error(error);
            res.status(500).send('Lỗi server');
        }
    }


    async chatWithFriend(req, res) {
        const user = req.session.user;
        const friendId = req.params.friendId;

        if (!user) return res.redirect('/users/login');

        let conversation = await Conversation.findOne({
            members: { $all: [user.id, friendId] }
        });

        if (!conversation) {
            conversation = await Conversation.create({ members: [user.id, friendId] });
        }

        // Lấy tin nhắn cũ
        const messages = await Message.find({ conversationId: conversation._id })
            .sort({ createdAt: 1 }) // tin nhắn cũ lên trước
            .lean();

        messages.forEach(msg => {
            msg.senderId = String(msg.senderId);
            msg.createdAt = msg.createdAt.toISOString();
        });


        const friend = await User.findById(friendId).lean();

        res.render('message/userChat', {
            user,
            friend,
            messages,
            conversationId: conversation._id.toString(),
        });
    }

}
module.exports = new MessageController
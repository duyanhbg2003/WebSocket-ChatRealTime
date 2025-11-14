// socket/index.js
const Message = require('../Model/Message');
const Conversation = require('../Model/Conversation');
const User = require('../Model/Users');


module.exports = function (io) {
    io.on('connection', (socket) => {
        console.log('🔌 User connected:', socket.id);

        // Khi client gửi userId lên (sau khi login xong)
        socket.on('userOnline', async (userId) => {
            socket.userId = userId;
            await User.findByIdAndUpdate(userId, { isOnline: true });
            io.emit('updateStatus', { userId, isOnline: true });
        });

        // ------------------- CHAT -------------------
        socket.on('joinRoom', (conversationId) => {
            socket.join(conversationId);
            console.log(`🟢 User joined room: ${conversationId}`);
            socket.emit('joinedRoom', 'Bạn đã tham gia phòng chat!');
        });

        socket.on('sendMessage', async (data) => {
            try {
                const msg = await Message.create({
                    conversationId: data.conversationId,
                    senderId: data.senderId,
                    text: data.text,
                    type: data.type || detectType(data.text),
                    createdAt: new Date()
                });

                // Chỉ gửi cho các client khác trong room (không gửi lại cho sender)
                io.to(data.conversationId).emit('receiveMessage', msg);
                // --- Cập nhật lastMessage cho conversation ---
                const conversation = await Conversation.findById(data.conversationId);
                if (conversation) {
                    conversation.lastMessage = data.text;
                    conversation.updatedAt = new Date();
                    await conversation.save();

                    // --- Lấy friend info để emit cho tất cả client ---
                    const friendId = conversation.members.find(id => id.toString() !== data.senderId.toString());
                    const friend = await User.findById(friendId).select('username avatar').lean();

                    if (friend) {
                        io.emit('updateFriendList', {
                            _id: friend._id,
                            username: friend.username,
                            avatar: friend.avatar,
                            lastMessage: data.text
                        });
                    }
                }
            } catch (err) {
                console.error('❌ Lỗi khi tạo message:', err);
            }
        });

        // ------------------- FEED -------------------
        socket.on('newFeed', (feed) => {
            console.log('📢 New feed broadcasted:', feed._id);
            io.emit('newFeed', feed); // broadcast toàn bộ client
        });

        socket.on('newComment', (data) => {
            console.log('💬 New comment broadcasted:', data.feedId);
            io.emit('newComment', data); // broadcast toàn bộ client
        });

        // ------------------- DISCONNECT -------------------
        socket.on('disconnect', async () => {
            if (socket.userId) {
                await User.findByIdAndUpdate(socket.userId, {
                    isOnline: false,
                    lastActive: new Date()
                });

                io.emit('updateStatus', {
                    userId: socket.userId,
                    isOnline: false,
                    lastActive: new Date()
                });
            }

            console.log('❌ User disconnected:', socket.id);
        });
    });

};

// ------------------- HELPER -------------------
function detectType(text) {
    if (/\.(jpg|jpeg|png|gif)$/i.test(text)) return 'image';
    if (/\.(mp4|mov|avi|mkv)$/i.test(text)) return 'video';
    if (/\.(pdf|doc|docx|xls|xlsx|zip|rar|txt)$/i.test(text)) return 'file';
    return 'text';
}

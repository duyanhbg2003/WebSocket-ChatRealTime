require('dotenv').config();
const express = require('express')
const { engine } = require('express-handlebars');
const session = require('express-session');
const app = express()
const port = process.env.PORT || 8080;
const path = require('path'); // <-- thêm dòng này
const http = require('http');
const { Server } = require('socket.io');
const server = http.createServer(app);
const allHelpers = require('./helpers/allHelpers')


const io = new Server(server);
// Cho phép truy cập socket từ controller
app.set('io', io);
const initSocket = require('./socket/index'); // ✅ import module socket riêng
initSocket(io);
app.use(express.json()); //giúp đọc dữ liệu JSON
app.use(express.urlencoded({ extended: true })); //giúp Express đọc dữ liệu form

// ✅ Cấu hình session
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // để true nếu dùng HTTPS
}));

/// Kết nối MongoDB
const db = require('./config/db/index')
db.connectDB();



// chạy routes
const route = require('./routes/index')
route(app)

// ---- Cấu hình Handlebars ----
app.engine('hbs', engine({
    extname: '.hbs',
    helpers: allHelpers //gọi lại Helper để dùng 
})); // file .hbs
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'resources/views')); // thư mục chứa template: đường dẫn đến view engine handlebars


// ---- Static files ---- : đường dẫn đến file tĩnh và css
app.use(express.static(path.join(__dirname, 'resources/public')));

server.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
});


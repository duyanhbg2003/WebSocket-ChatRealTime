const HomeRouter = require('./home')

const UsersRouter = require('./users')

const MessageRouter = require('./message')

const UploadRouter = require('./upload');

const FeedRouter = require('./feed');




function route(app) {
    //trang chủ
    app.use('/', HomeRouter)

    app.use('/users', UsersRouter)

    app.use('/message', MessageRouter)

    app.use('/upload', UploadRouter)

    app.use('/feed', FeedRouter)




}
module.exports = route
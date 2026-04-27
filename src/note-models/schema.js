const mongoose = require('mongoose')
const signup_schema = mongoose.Schema({
    username: {
        type: String, 
        unique: true,
        require: true
    },
    password: {
        type: String,
        require: true
    }
})
const signup_model = mongoose.model('chat-signups', signup_schema)
module.exports = signup_model
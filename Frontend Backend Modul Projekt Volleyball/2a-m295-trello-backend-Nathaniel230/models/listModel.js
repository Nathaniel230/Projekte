const mongoose = require('mongoose');

const listSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Eine Liste braucht einen Namen'],
        trim: true
    }
}, { versionKey: false });

const List = mongoose.model('List', listSchema);

module.exports = List;

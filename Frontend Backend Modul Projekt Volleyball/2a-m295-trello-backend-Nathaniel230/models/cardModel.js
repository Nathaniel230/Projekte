const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Eine Karte braucht einen Namen'],
        trim: true,
        minlength: [2, 'Der Name muss mindestens 2 Zeichen lang sein']
    },
    desc: {
        type: String,
        trim: true
    },
    listId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'List',
        required: [true, 'Eine Karte muss zu einer Liste gehören']
    }
}, { versionKey: false });

const Card = mongoose.model('Card', cardSchema);

module.exports = Card;

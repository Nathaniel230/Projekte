// models/matchberichtModel.js
const mongoose = require('mongoose');


const matchberichtSchema = new mongoose.Schema({
    titel: {
        type: String,
        required: [true, 'Ein Titel ist erforderlich.']
    },
    inhalt: {
        type: String,
        required: [true, 'Ein Inhalt ist erforderlich.']
    }
});

module.exports = mongoose.model('Matchbericht', matchberichtSchema, 'matchberichte');

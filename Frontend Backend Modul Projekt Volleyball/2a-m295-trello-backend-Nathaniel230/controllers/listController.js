const mongoose = require('mongoose');
const List = require('../models/listModel');
const Card = require('../models/cardModel');
const APIFeatures = require('../utils/APIFeatures');
const catchAsync = require('../utils/catchAsync');

// GET /api/v1/lists  (z.B. ?name=Herren1)
exports.getAllLists = catchAsync(async (req, res) => {
    const lists = await new APIFeatures(List.find(), req.query)
        .filter()
        .sort()
        .limitFields()
        .paginate()
        .exec();

    res.status(200).json({ status: 'success', results: lists.length, data: lists });
});

// GET /api/v1/lists/:id/cards -> alle Spieler eines Teams
exports.getCardsByList = catchAsync(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ status: 'fail', message: 'Ungültige List-ID' });
    }

    const cards = await new APIFeatures(Card.find({ listId: id }), req.query)
        .filter()
        .sort()
        .limitFields()
        .paginate()
        .exec();

    res.status(200).json({ status: 'success', results: cards.length, data: cards });
});

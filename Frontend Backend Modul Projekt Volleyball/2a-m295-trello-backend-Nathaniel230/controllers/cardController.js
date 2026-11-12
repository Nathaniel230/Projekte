const Card = require('../models/cardModel');
const APIFeatures = require('../utils/APIFeatures');
const catchAsync = require('../utils/catchAsync');

// GET /api/v1/cards
exports.getAllCards = catchAsync(async (req, res) => {
    const cards = await new APIFeatures(Card.find(), req.query)
        .filter()
        .sort()
        .limitFields()
        .paginate()
        .exec();

    res.status(200).json({ status: 'success', results: cards.length, data: cards });
});

// POST /api/v1/cards
exports.createCard = catchAsync(async (req, res) => {
    const { name, desc, listId } = req.body;
    const newCard = await Card.create({ name, desc, listId });
    res.status(201).json({ status: 'success', data: newCard });
});

// PUT /api/v1/cards/:id
exports.updateCard = catchAsync(async (req, res) => {
    const { name, desc } = req.body;
    const updatedCard = await Card.findByIdAndUpdate(
        req.params.id,
        { name, desc },
        { new: true, runValidators: true }
    );

    if (!updatedCard) {
        return res.status(404).json({ status: 'fail', message: 'Karte nicht gefunden' });
    }

    res.status(200).json({ status: 'success', data: updatedCard });
});

// DELETE /api/v1/cards/:id
exports.deleteCard = catchAsync(async (req, res) => {
    const deletedCard = await Card.findByIdAndDelete(req.params.id);

    if (!deletedCard) {
        return res.status(404).json({ status: 'fail', message: 'Karte nicht gefunden' });
    }

    res.status(204).send();
});

// GET /api/v1/cards/stats -> Anzahl Spieler pro Team
exports.getCardStats = catchAsync(async (req, res) => {
    const stats = await Card.aggregate([
        { $group: { _id: '$listId', total: { $sum: 1 } } },
        { $lookup: { from: 'lists', localField: '_id', foreignField: '_id', as: 'list' } },
        { $unwind: '$list' },
        { $project: { _id: 0, listName: '$list.name', total: 1 } }
    ]);

    res.status(200).json({ status: 'success', data: stats });
});

const Matchbericht = require('../models/matchberichtModel');
const catchAsync = require('../utils/catchAsync');

// In der DB heissen die Felder titel/inhalt, das Frontend bekommt title/content
const toResponse = (bericht) => ({
    id: bericht._id,
    title: bericht.titel,
    content: bericht.inhalt
});

// GET /api/v1/matchberichte
exports.getAllMatchberichte = catchAsync(async (req, res) => {
    const matchberichte = await Matchbericht.find();
    res.status(200).json({
        status: 'success',
        results: matchberichte.length,
        data: { matchberichte: matchberichte.map(toResponse) }
    });
});

// POST /api/v1/matchberichte
exports.createMatchbericht = catchAsync(async (req, res) => {
    const { titel, inhalt } = req.body;
    const neuerBericht = await Matchbericht.create({ titel, inhalt });
    res.status(201).json({
        status: 'success',
        data: { matchbericht: toResponse(neuerBericht) }
    });
});

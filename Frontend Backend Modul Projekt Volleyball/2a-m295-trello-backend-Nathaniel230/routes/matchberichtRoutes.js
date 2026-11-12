// routes/matchberichtRoutes.js
const express = require('express');
const matchberichtController = require('../controllers/matchberichtController');

const router = express.Router();


router.get('/', matchberichtController.getAllMatchberichte);
router.post('/', matchberichtController.createMatchbericht);

module.exports = router;

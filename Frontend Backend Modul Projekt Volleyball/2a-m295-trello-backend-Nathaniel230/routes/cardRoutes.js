const express = require('express');
const router = express.Router();
const cardController = require('../controllers/cardController');
const userController = require('../controllers/userController');

// Statistik-Route
router.get('/stats', userController.protect, cardController.getCardStats);

router
    .route('/')
    .get(userController.protect, cardController.getAllCards)
    .post(userController.protect, cardController.createCard);

router
    .route('/:id')
    .put(userController.protect, cardController.updateCard)
    .delete(userController.protect, cardController.deleteCard);

module.exports = router;

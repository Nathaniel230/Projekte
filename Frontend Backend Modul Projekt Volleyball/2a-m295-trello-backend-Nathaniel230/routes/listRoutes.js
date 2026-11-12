const express = require('express');
const router = express.Router();
const listController = require('../controllers/listController');
const userController = require('../controllers/userController');


// Listen-Routen
router
    .route('/')
    .get(userController.protect, listController.getAllLists);

router
    .route('/:id/cards')
    .get(userController.protect, listController.getCardsByList);

module.exports = router;

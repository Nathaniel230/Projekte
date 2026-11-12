const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const listRoutes = require('./routes/listRoutes');
const cardRoutes = require('./routes/cardRoutes');
const userRoutes = require('./routes/userRoutes');
const matchberichtRoutes = require('./routes/matchberichtRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routen
app.use('/api/v1/lists', listRoutes);
app.use('/api/v1/cards', cardRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/matchberichte', matchberichtRoutes);

// Unbekannte Route -> 404
app.all('*', (req, res) => {
    res.status(404).json({ status: 'fail', message: `Route ${req.originalUrl} nicht gefunden` });
});

// Zentraler Error-Handler: alle Fehler aus catchAsync landen hier
app.use((err, req, res, next) => {
    // Mongoose-Validierungsfehler (z.B. Name zu kurz) sind Fehler des Clients
    const statusCode = err.statusCode || (err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500);
    res.status(statusCode).json({
        status: statusCode < 500 ? 'fail' : 'error',
        message: err.message
    });
});

module.exports = app;

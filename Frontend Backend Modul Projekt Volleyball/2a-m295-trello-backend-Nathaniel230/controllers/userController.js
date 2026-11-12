const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const catchAsync = require('../utils/catchAsync');

// JWT-Token mit der User-ID erzeugen
const signToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

// POST /api/v1/users/signup
exports.signup = catchAsync(async (req, res) => {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ status: 'fail', message: 'E-Mail bereits registriert' });
    }

    const newUser = await User.create({ email, password });

    res.status(201).json({
        status: 'success',
        message: 'User erstellt',
        token: signToken(newUser._id),
        data: { userId: newUser._id, email: newUser.email }
    });
});

// POST /api/v1/users/login
exports.login = catchAsync(async (req, res) => {
    const { email, password } = req.body;

    // Passwort ist im Model mit select: false versteckt, darum hier explizit holen
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.correctPassword(password, user.password))) {
        return res.status(401).json({ status: 'fail', message: 'Ungültige E-Mail oder Passwort' });
    }

    res.status(200).json({
        status: 'success',
        message: 'Login erfolgreich',
        token: signToken(user._id),
        data: { userId: user._id, email: user.email }
    });
});

// GET /api/v1/users
exports.getAllUsers = catchAsync(async (req, res) => {
    const users = await User.find();
    res.status(200).json({ status: 'success', results: users.length, data: users });
});

// Middleware: lässt nur Anfragen mit gültigem Token durch
exports.protect = catchAsync(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

    if (!token) {
        return res.status(401).json({ status: 'fail', message: 'Bitte zuerst einloggen' });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(401).json({ status: 'fail', message: 'Token ungültig oder abgelaufen' });
    }

    // Gibt es den User zum Token noch?
    const user = await User.findById(decoded.id);
    if (!user) {
        return res.status(401).json({ status: 'fail', message: 'User existiert nicht mehr' });
    }

    req.user = user;
    next();
});

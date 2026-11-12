const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Bitte gib eine E-Mail an'],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Bitte gib ein Passwort an'],
        minlength: [6, 'Das Passwort muss mindestens 6 Zeichen lang sein'],
        select: false // Passwort wird nie automatisch mitgeschickt
    }
});

// Passwort vor dem Speichern hashen
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Eingegebenes Passwort mit dem gespeicherten Hash vergleichen
userSchema.methods.correctPassword = function (candidate, hashed) {
    return bcrypt.compare(candidate, hashed);
};

module.exports = mongoose.model('User', userSchema);

const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { requireLogin, asyncHandler } = require('../middleware/auth');

const router = express.Router();

// Display the registration page.
router.get('/register', (req, res) => {
    if (req.session.user) return res.redirect('/');

    res.render('register', {
        title: 'Register',
        error: null
    });
});

// Register a new user.
router.post('/register', asyncHandler(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || name.length > 80 ||
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        password.length < 12 ||
        Buffer.byteLength(password) > 72) {

        return res.status(400).render('register', {
            title: 'Register',
            error: 'Enter a valid name, email and password of at least 12 characters.'
        });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return res.status(400).render('register', {
            title: 'Register',
            error: 'An account with this email already exists.'
        });
    }

    // Hash the password before saving it.
    const hashedPassword = await bcrypt.hash(password, 12);

    try {
        await User.create({
            name,
            email,
            password: hashedPassword
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).render('register', {
                title: 'Register',
                error: 'An account with this email already exists.'
            });
        }
        throw err;
    }

    res.redirect('/login?registered=1');
}));

// Display the login page.
router.get('/login', (req, res) => {
    if (req.session.user) return res.redirect('/');

    res.render('login', {
        title: 'Login',
        error: null,
        success: req.query.registered === '1'
            ? 'Account created successfully. You can now log in.'
            : null
    });
});

// Authenticate the user.
router.post('/login', asyncHandler(async (req, res, next) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const user = await User.findOne({ email }).select('+password');

    const validPassword = user &&
        Buffer.byteLength(password) <= 72 &&
        await bcrypt.compare(password, user.password);

    if (!validPassword) {
        return res.status(401).render('login', {
            title: 'Login',
            error: 'Incorrect email or password.',
            success: null
        });
    }

    // Regenerate the session after successful authentication.
    req.session.regenerate(err => {
        if (err) return next(err);

        req.session.user = {
            id: user._id.toString(),
            name: user.name
        };

        req.session.save(err => {
            if (err) return next(err);
            res.redirect('/');
        });
    });
}));

// Destroy the session when the user logs out.
router.post('/logout', requireLogin, (req, res, next) => {
    req.session.destroy(err => {
        if (err) return next(err);

        res.clearCookie('campusfind.sid');
        res.redirect('/');
    });
});

module.exports = router;
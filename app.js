require('dotenv').config();

const express = require('express');
const path = require('path');
const crypto = require('crypto');
const session = require('express-session');
const mongoStorePackage = require('connect-mongo');
const { rateLimit } = require('express-rate-limit');

const connectDB = require('./config/database');
const User = require('./models/User');
const boardRoutes = require('./routes/board');
const authRoutes = require('./routes/auth');

// Support different CommonJS export formats.
const MongoStore = mongoStorePackage.default ||
    mongoStorePackage.MongoStore ||
    mongoStorePackage;

const app = express();
const port = process.env.PORT || 3000;
const production = process.env.NODE_ENV === 'production';

async function start() {
    if (!process.env.MONGODB_URI ||
        !process.env.SESSION_SECRET ||
        process.env.SESSION_SECRET.length < 32) {
        throw new Error('Missing database URI or valid session secret.');
    }

    // Connect to MongoDB before starting the server.
    await connectDB();
    await User.init();

    if (production) {
        app.set('trust proxy', 1);
    }

    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));

    app.use(express.urlencoded({
        extended: false,
        limit: '20kb'
    }));

    app.use(express.static(path.join(__dirname, 'public')));

    // Store user sessions in MongoDB.
    app.use(session({
        name: 'campusfind.sid',
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,

        store: MongoStore.create({
            mongoUrl: process.env.MONGODB_URI,
            dbName: 'campusfind',
            collectionName: 'sessions'
        }),

        cookie: {
            httpOnly: true,
            secure: production,
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000
        }
    }));

    // Default variables available to EJS pages.
    app.locals.currentUser = null;
    app.locals.csrfToken = '';

    // Make login information available to every page.
    app.use((req, res, next) => {
        res.locals.currentUser = req.session.user || null;

        // Generate a token to protect submitted forms.
        if (!req.session.csrfToken) {
            req.session.csrfToken =
                crypto.randomBytes(32).toString('hex');
        }

        res.locals.csrfToken = req.session.csrfToken;

        if (req.method === 'POST' &&
            req.body?._csrf !== req.session.csrfToken) {
            return res.status(403).render('message', {
                title: 'Invalid request',
                message: 'Refresh the page and try again.'
            });
        }

        next();
    });

    // Limit repeated authentication attempts.
    const authLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 20,
        message: 'Too many attempts. Please try again later.'
    });

    app.post(['/login', '/register'], authLimiter);

    // Register application routes.
    app.use('/', authRoutes);
    app.use('/', boardRoutes);

    // Handle pages that do not exist.
    app.use((req, res) => {
        res.status(404).render('message', {
            title: 'Page not found',
            message: 'That page does not exist.'
        });
    });

    // Handle unexpected application errors.
    app.use((err, req, res, next) => {
        console.error(err.name);

        if (res.headersSent) return next(err);

        res.status(500).render('message', {
            title: 'Something went wrong',
            message: 'Please try again later.'
        });
    });

    app.listen(port, () => {
        console.log(`CampusFind running on port ${port}`);
    });
}

start().catch(err => {
    console.error('Unable to start CampusFind:', err.name);
    process.exit(1);
});

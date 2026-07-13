require('dotenv').config();

const path = require('path');
const express = require('express');
const expressLayout = require('express-ejs-layouts');
const methodOverride = require('method-override');
const cookieParser = require('cookie-parser');
const { MongoStore } = require('connect-mongo');
const session = require('express-session');

const connectDB = require('./server/config/db');
const { isActiveRoute } = require('./server/helpers/routeHelpers')

const app = express();
const PORT = process.env.PORT || 5000;

const dns = require('dns');
if (process.env.NODE_ENV !== 'production') {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
}

// Database Connection Middleware
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.error("Database connection failed during middleware check:", err);
        res.status(500).send("Database connection error. Please try again later.");
    }
});

app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(cookieParser());
app.use(methodOverride('_method'));

app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI
    }),
}))

app.use(express.static(path.join(__dirname, 'public'))); //If the browser asks for a file, first check if it exists inside the public folder

//Template Engine
app.use(expressLayout);
app.set('views', path.join(__dirname, 'views'));
app.set('layout', './layouts/main');
app.set('view engine', 'ejs');
app.set('case sensitive routing', true);

app.locals.isActiveRoute = isActiveRoute;

app.use('/', require('./server/routes/main'));
app.use('/', require('./server/routes/admin'));

app.listen(PORT, ()=>{
    console.log(`App is listening on port ${PORT}`);
});

module.exports = app;


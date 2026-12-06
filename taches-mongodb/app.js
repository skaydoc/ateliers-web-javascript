var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const mongoose = require('mongoose');

// Connexion à la base de données tasksBase
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tasksBase')
  .then(() => {
    console.log('Connexion à la base de données tasksBase réussie');
  })
  .catch((err) => {
    console.error('Erreur de connexion à la base de données:', err);
  });

var indexRouter = require('./routes/index');
//gestion de route par controller 
var errorController = require('./controllers/errorController');
const rootRouter = require('./routes/root');
const jsonRouter = require('./routes/json');


var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Middleware pour servir les ressources statiques
app.use(express.static(path.join(__dirname, 'public')));


app.use('/', rootRouter);
app.use('/json', jsonRouter);

//nouvelle logique avec task 
const taskRouter = require('./routes/task');

app.use('/task', taskRouter);

// catch 404 and forward to error handler
app.use((req, res, next) => {
  res.status(404).sendFile(path.join(__dirname, 'views/error.html'));
});

// error handler
app.use(errorController.handleError);

module.exports = app;

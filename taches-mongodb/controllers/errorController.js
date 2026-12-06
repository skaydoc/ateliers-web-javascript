// Controller for error handling

exports.handleNotFound = (req, res, next) => {
  const error = new Error('Not Found');
  error.status = 404;
  next(error);
};

exports.handleError = (err, req, res, next) => {
  res.status(err.status || 500);
  res.render('error', {
    message: err.message,
    error: req.app.get('env') === 'development' ? err : {}
  });
};
// Controller for the home route

exports.getHomePage = (req, res, next) => {
  res.render('index', { title: 'Express' });
};
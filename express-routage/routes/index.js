var express = require('express');
var router = express.Router();

const rootRouter = require('./root');
const jsonRouter = require('./json');

// Utilisation des sous-routeurs
router.use('/', rootRouter);
router.use('/json', jsonRouter);

module.exports = router;
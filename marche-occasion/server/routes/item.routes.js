const express = require('express');
const router = express.Router();
const itemController = require('../controllers/item.controller');
const { verifyToken } = require('../middleware/auth.middleware');

// Toutes les routes d'items sont protégées
router.use(verifyToken);

router.post('/', itemController.create);
router.get('/mine', itemController.getMine);
router.get('/others', itemController.getOthers);
router.delete('/:id', itemController.remove);

module.exports = router;

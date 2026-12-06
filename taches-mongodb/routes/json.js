const express = require('express');
const router = express.Router();

// Route /json
router.get('/', (req, res) => {
  res.json({
    message: 'JSON response.',
    status: 'success'
  });
});

// Route /json/random
router.get('/random', (req, res) => {
  const randomValue = Math.floor(Math.random() * 101);
  res.json({ randomValue });
});


module.exports = router;
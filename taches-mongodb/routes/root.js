const express = require('express');
const path = require('path');
const router = express.Router();

// Route /first
router.get('/first', (req, res) => {
  res.sendFile(path.join(__dirname, '../html/first.html'));
});

// Route /second
router.get('/second', (req, res) => {
  res.sendFile(path.join(__dirname, '../html/second.html'));
});

// Route /todo
router.get('/todo', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/todo.html'));
});
module.exports = router;
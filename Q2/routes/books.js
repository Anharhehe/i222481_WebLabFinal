const express = require('express');
const { searchBooks } = require('../controllers/catalogController');
const verifyToken = require('../middleware/auth');

const router = express.Router();

// GET /api/books?title=&author=&genre=
router.get('/', verifyToken, searchBooks);

module.exports = router;

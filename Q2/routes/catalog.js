const express = require('express');
const { body } = require('express-validator');
const { addBook, updateBook, deleteBook } = require('../controllers/catalogController');
const verifyToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorize');

const router = express.Router();

// POST /api/catalog  — add book (librarian, admin)
router.post(
  '/',
  verifyToken,
  authorizeRole('librarian', 'admin'),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('author').notEmpty().withMessage('Author is required'),
    body('isbn').notEmpty().withMessage('ISBN is required'),
    body('totalCopies').isInt({ min: 1 }).withMessage('totalCopies must be a positive integer'),
  ],
  addBook
);

// PATCH /api/catalog/:id  — update book (librarian, admin)
router.patch(
  '/:id',
  verifyToken,
  authorizeRole('librarian', 'admin'),
  [
    body('totalCopies')
      .optional()
      .isInt({ min: 0 })
      .withMessage('totalCopies must be a non-negative integer'),
  ],
  updateBook
);

// DELETE /api/catalog/:id  — delete book (admin only)
router.delete('/:id', verifyToken, authorizeRole('admin'), deleteBook);

module.exports = router;

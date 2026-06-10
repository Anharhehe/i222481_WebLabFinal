const express = require('express');
const {
  borrowBook,
  getMyBorrows,
  getOverdue,
  returnBook,
  renewBook,
} = require('../controllers/borrowController');
const verifyToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorize');

const router = express.Router();

// ⚠️ /overdue must be registered BEFORE /:id routes
// GET /api/borrow/overdue  — all overdue (librarian, admin)
router.get('/overdue', verifyToken, authorizeRole('librarian', 'admin'), getOverdue);

// POST /api/borrow  — borrow a book (member)
router.post('/', verifyToken, authorizeRole('member'), borrowBook);

// GET /api/borrow  — own borrow history (member)
router.get('/', verifyToken, authorizeRole('member'), getMyBorrows);

// PATCH /api/borrow/:id/return  — return a book (member, librarian)
router.patch('/:id/return', verifyToken, authorizeRole('member', 'librarian'), returnBook);

// PATCH /api/borrow/:id/renew  — renew a borrow (member)
router.patch('/:id/renew', verifyToken, authorizeRole('member'), renewBook);

module.exports = router;

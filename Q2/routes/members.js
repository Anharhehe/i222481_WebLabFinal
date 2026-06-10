const express = require('express');
const { body } = require('express-validator');
const { listMembers, updateMemberStatus } = require('../controllers/memberController');
const verifyToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorize');

const router = express.Router();

// GET /api/members  — list all members (librarian, admin)
router.get('/', verifyToken, authorizeRole('librarian', 'admin'), listMembers);

// PATCH /api/members/:id/status  — toggle status (admin only)
router.patch(
  '/:id/status',
  verifyToken,
  authorizeRole('admin'),
  [body('status').notEmpty().withMessage('Status is required')],
  updateMemberStatus
);

module.exports = router;

const { validationResult } = require('express-validator');
const User = require('../models/User');

// GET /api/members  — list all members
const listMembers = async (req, res) => {
  try {
    const members = await User.find({ role: 'member' }).sort({ createdAt: -1 });
    return res.status(200).json({ members });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /api/members/:id/status  — toggle member status (admin only)
const updateMemberStatus = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ message: 'Status must be "active" or "suspended"' });
    }

    const member = await User.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    if (member.role !== 'member') {
      return res.status(400).json({ message: 'Can only update status of members' });
    }

    member.status = status;
    await member.save();

    return res.status(200).json({
      user: { id: member._id, name: member.name, email: member.email, status: member.status },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { listMembers, updateMemberStatus };

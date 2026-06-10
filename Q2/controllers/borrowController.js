const Borrow = require('../models/Borrow');
const Book = require('../models/Book');
const User = require('../models/User');

// POST /api/borrow  — borrow a book
const borrowBook = async (req, res) => {
  try {
    const { bookId } = req.body;
    if (!bookId) {
      return res.status(400).json({ message: 'bookId is required' });
    }

    // Check user is active
    const user = await User.findById(req.user.id);
    if (!user || user.status !== 'active') {
      return res.status(403).json({ message: 'Your account is suspended' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: 'No available copies to borrow' });
    }

    // Check user isn't already borrowing this book
    const active = await Borrow.findOne({ user: req.user.id, book: bookId, status: 'borrowed' });
    if (active) {
      return res.status(400).json({ message: 'You are already borrowing this book' });
    }

    book.availableCopies -= 1;
    await book.save();

    const borrow = await Borrow.create({ user: req.user.id, book: bookId });
    await borrow.populate('book', 'title author isbn');

    return res.status(201).json({ borrow });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/borrow  — member's own borrow history
const getMyBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find({ user: req.user.id })
      .populate('book', 'title author isbn')
      .sort({ borrowedAt: -1 });
    return res.status(200).json({ borrows });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/borrow/overdue  — all overdue borrows (librarian/admin)
const getOverdue = async (req, res) => {
  try {
    // Update overdue status in DB before returning
    await Borrow.updateMany(
      { status: 'borrowed', dueDate: { $lt: new Date() } },
      { $set: { status: 'overdue' } }
    );

    const borrows = await Borrow.find({ status: 'overdue' })
      .populate('user', 'name email')
      .populate('book', 'title author isbn')
      .sort({ dueDate: 1 });

    return res.status(200).json({ borrows });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /api/borrow/:id/return  — return a book
const returnBook = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    if (borrow.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    // Only the borrowing member or a librarian/admin can return
    const isBorrower = borrow.user.toString() === req.user.id;
    const isStaff = ['librarian', 'admin'].includes(req.user.role);
    if (!isBorrower && !isStaff) {
      return res.status(403).json({ message: 'Not authorized to return this book' });
    }

    borrow.status = 'returned';
    borrow.returnedAt = new Date();
    await borrow.save();

    await Book.findByIdAndUpdate(borrow.book, { $inc: { availableCopies: 1 } });

    await borrow.populate('book', 'title author isbn');
    return res.status(200).json({ borrow });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /api/borrow/:id/renew  — extend dueDate by 14 days
const renewBook = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    if (borrow.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to renew this borrow' });
    }

    if (borrow.status !== 'borrowed') {
      return res.status(400).json({ message: 'Only active borrows can be renewed' });
    }

    borrow.dueDate = new Date(borrow.dueDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    borrow.renewedAt = new Date();
    await borrow.save();

    await borrow.populate('book', 'title author isbn');
    return res.status(200).json({ borrow });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { borrowBook, getMyBorrows, getOverdue, returnBook, renewBook };

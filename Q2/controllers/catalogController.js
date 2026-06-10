const { validationResult } = require('express-validator');
const Book = require('../models/Book');

// GET /api/books  — search all books
const searchBooks = async (req, res) => {
  try {
    const filter = {};
    if (req.query.title)  filter.title  = { $regex: req.query.title,  $options: 'i' };
    if (req.query.author) filter.author = { $regex: req.query.author, $options: 'i' };
    if (req.query.genre)  filter.genre  = { $regex: req.query.genre,  $options: 'i' };

    const books = await Book.find(filter).populate('addedBy', 'name email');
    return res.status(200).json({ books });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/catalog  — add new book
const addBook = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { title, author, isbn, genre, description, totalCopies } = req.body;

    const existing = await Book.findOne({ isbn });
    if (existing) {
      return res.status(400).json({ message: 'A book with this ISBN already exists' });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      genre,
      description,
      totalCopies,
      availableCopies: totalCopies,
      addedBy: req.user.id,
    });

    return res.status(201).json({ book });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /api/catalog/:id  — update book details
const updateBook = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const allowed = ['title', 'author', 'genre', 'description', 'totalCopies'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) book[field] = req.body[field];
    });

    // Keep availableCopies consistent if totalCopies changed
    if (req.body.totalCopies !== undefined) {
      const borrowed = book.totalCopies - book.availableCopies;
      book.availableCopies = Math.max(0, req.body.totalCopies - borrowed);
      book.totalCopies = req.body.totalCopies;
    }

    await book.save();
    return res.status(200).json({ book });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/catalog/:id  — delete a book
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await book.deleteOne();
    return res.status(200).json({ message: 'Book deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { searchBooks, addBook, updateBook, deleteBook };

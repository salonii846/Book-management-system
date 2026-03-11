const Book = require('../models/Book');
const { hasPermission } = require('../middleware/rbac');

/**
 * Get all books (accessible to all authenticated users)
 */
exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      count: books.length,
      data: {
        books,
      },
    });
  } catch (error) {
    console.error('Get all books error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching books',
      error: error.message,
    });
  }
};

/**
 * Get book by ID (accessible to all authenticated users)
 */
exports.getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    const book = await Book.findById(id).populate('createdBy', 'name email');

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        book,
      },
    });
  } catch (error) {
    console.error('Get book by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching book',
      error: error.message,
    });
  }
};

/**
 * Create a new book (admin only)
 */
exports.createBook = async (req, res) => {
  try {
    // Check permission
    if (!hasPermission(req.user.role, 'canCreateBook')) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to create books',
      });
    }

    const { title, author, description, isbn, publishedDate, category, pages, language, price, inventory } = req.body;

    // Validation
    if (!title || !author) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title and author',
      });
    }

    const book = new Book({
      title,
      author,
      description,
      isbn,
      publishedDate,
      category,
      pages,
      language,
      price,
      inventory: inventory || 1,
      createdBy: req.user.id,
    });

    await book.save();
    await book.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: {
        book,
      },
    });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating book',
      error: error.message,
    });
  }
};

/**
 * Update book (admin only)
 */
exports.updateBook = async (req, res) => {
  try {
    // Check permission
    if (!hasPermission(req.user.role, 'canUpdateBook')) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update books',
      });
    }

    const { id } = req.params;
    const { title, author, description, isbn, publishedDate, category, pages, language, price, inventory } = req.body;

    let book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    // Update fields
    if (title) book.title = title;
    if (author) book.author = author;
    if (description) book.description = description;
    if (isbn) book.isbn = isbn;
    if (publishedDate) book.publishedDate = publishedDate;
    if (category) book.category = category;
    if (pages) book.pages = pages;
    if (language) book.language = language;
    if (price) book.price = price;
    if (inventory !== undefined) book.inventory = inventory;

    book = await book.save();
    await book.populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: {
        book,
      },
    });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating book',
      error: error.message,
    });
  }
};

/**
 * Delete book (admin only)
 */
exports.deleteBook = async (req, res) => {
  try {
    // Check permission
    if (!hasPermission(req.user.role, 'canDeleteBook')) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete books',
      });
    }

    const { id } = req.params;

    const book = await Book.findByIdAndDelete(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Book deleted successfully',
      data: {
        deletedBook: book,
      },
    });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting book',
      error: error.message,
    });
  }
};

/**
 * Search books by category
 */
exports.searchByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const books = await Book.find({ category }).populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      count: books.length,
      data: {
        books,
      },
    });
  } catch (error) {
    console.error('Search by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching books',
      error: error.message,
    });
  }
};

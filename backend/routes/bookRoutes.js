const express = require('express');
const bookController = require('../controllers/bookController');
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

/**
 * Public reading routes (authentication required)
 */
// Get all books
router.get('/', auth, bookController.getAllBooks);

// Get book by ID
router.get('/:id', auth, bookController.getBookById);

// Search books by category
router.get('/category/:category', auth, bookController.searchByCategory);

/**
 * Admin only routes (CRUD operations)
 */
// Create new book
router.post('/', auth, authorize('admin'), bookController.createBook);

// Update book
router.put('/:id', auth, authorize('admin'), bookController.updateBook);

// Delete book
router.delete('/:id', auth, authorize('admin'), bookController.deleteBook);

module.exports = router;

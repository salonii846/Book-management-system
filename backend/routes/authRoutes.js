const express = require('express');
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

/**
 * Public routes
 */
// Register new user
router.post('/register', authController.register);

// Login user
router.post('/login', authController.login);

/**
 * Protected routes (require authentication)
 */
// Get current user profile
router.get('/profile', auth, authController.getProfile);

/**
 * Admin only routes
 */
// Assign admin role to user
router.put('/assign-admin', auth, authorize('admin'), authController.assignAdminRole);

// Get all users
router.get('/users', auth, authorize('admin'), authController.getAllUsers);

module.exports = router;

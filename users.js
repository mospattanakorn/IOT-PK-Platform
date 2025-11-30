const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { auth, checkRole } = require('../middleware/auth');

// All routes require authentication and admin role
router.use(auth);
router.use(checkRole('admin'));

router.get('/', userController.getAllUsers);
router.put('/:userId/role', userController.updateUserRole);
router.put('/:userId/toggle-status', userController.toggleUserStatus);
router.delete('/:userId', userController.deleteUser);

module.exports = router;
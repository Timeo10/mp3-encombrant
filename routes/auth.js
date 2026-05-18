const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middlewares/auth');

// Routes publiques
router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);
router.get('/register', authController.getRegister);
router.post('/register', authController.postRegister);

// Routes protégées
router.get('/logout', authController.logout);
router.get('/profile', protect, authController.getProfile);

module.exports = router;

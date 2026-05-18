const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/auth');

// Toutes les routes nécessitent authentification + rôle agent ou gestionnaire
router.use(protect);
router.use(authorize('agent', 'gestionnaire'));

// Gestion des signalements
router.get('/signalements', adminController.getSignalements);
router.get('/signalements/:id', adminController.getSignalement);

// Gestion des utilisateurs (gestionnaires uniquement)
router.get('/utilisateurs', authorize('gestionnaire'), adminController.getUtilisateurs);
router.post('/utilisateurs/:id/toggle', authorize('gestionnaire'), adminController.toggleUtilisateur);
router.get('/utilisateurs/create', authorize('gestionnaire'), adminController.getCreateAgent);
router.post('/utilisateurs/create', authorize('gestionnaire'), adminController.postCreateAgent);

module.exports = router;

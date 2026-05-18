const express = require('express');
const router = express.Router();
const signalementController = require('../controllers/signalementController');

const { protect, authorize } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// Toutes les routes nécessitent une authentification
router.use(protect);

// Routes pour les citoyens
router.get('/mobile/resume', signalementController.getMobileResume);
router.get('/', signalementController.getSignalements);
router.get('/create', signalementController.getCreateSignalement);
router.post('/create', upload.single('photo'), signalementController.postCreateSignalement);
router.get('/:id', signalementController.getSignalement);



// Routes pour les agents et gestionnaires
router.post('/:id/statut', authorize('agent', 'gestionnaire'), signalementController.changerStatut);
router.post('/:id/assigner', authorize('agent', 'gestionnaire'), signalementController.assignerAgent);

module.exports = router;

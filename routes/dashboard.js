const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect, authorize } = require('../middlewares/auth');

// Routes protégées
router.use(protect);

// Dashboard principal
router.get('/', dashboardController.getDashboard);

// Classement des citoyens
router.get('/classement', dashboardController.getClassement);

// Statistiques (agents et gestionnaires uniquement)
router.get('/statistiques', authorize('agent', 'gestionnaire'), dashboardController.getStatistiques);

// API pour les graphiques
router.get('/api/chart-data', authorize('agent', 'gestionnaire'), dashboardController.getChartData);

module.exports = router;

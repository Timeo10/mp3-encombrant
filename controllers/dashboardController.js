const statisticsService = require('../services/statisticsService');
const pointsService = require('../services/pointsService');
const Signalement = require('../models/Signalement');

function wantsJson(req) {
  return (
    req.headers.accept?.includes('application/json') ||
    req.headers['x-client'] === 'mobile' ||
    req.xhr
  );
}

// Page d'accueil / Dashboard
exports.getDashboard = async (req, res) => {
  try {
    // Rediriger selon le rôle
    if (req.user.role === 'citoyen') {
      return res.redirect('/signalements');
    }

    // Pour agents et gestionnaires, afficher les stats
    const stats = await statisticsService.getToutesStatistiques();

    // Statistiques rapides
    const statsRapides = await Promise.all([
      Signalement.countDocuments({ statut: 'signale' }),
      Signalement.countDocuments({ statut: 'en_cours' }),
      Signalement.countDocuments({ statut: 'collecte' }),
      Signalement.countDocuments()
    ]);

    res.render('dashboard/index', {
      title: 'Dashboard',
      stats,
      statsRapides: {
        signales: statsRapides[0],
        enCours: statsRapides[1],
        collectes: statsRapides[2],
        total: statsRapides[3]
      },
      user: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', {
      title: 'Erreur',
      message: 'Erreur lors du chargement du dashboard',
      error: { status: 500 },
      user: req.user
    });
  }
};

// Page de statistiques détaillées
exports.getStatistiques = async (req, res) => {
  try {
    const stats = await statisticsService.getToutesStatistiques();

    res.render('dashboard/statistiques', {
      title: 'Statistiques Détaillées',
      stats,
      user: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', {
      title: 'Erreur',
      message: 'Erreur lors du chargement des statistiques',
      error: { status: 500 },
      user: req.user
    });
  }
};

// Page de classement des citoyens
exports.getClassement = async (req, res) => {
  try {
    const { classement, position, totalCitoyens } =
      await pointsService.getClassementAvecPosition(req.user._id, 20);

    if (wantsJson(req)) {
      return res.json({
        classement,
        position,
        totalCitoyens,
        user: {
          _id: req.user._id,
          nom: req.user.nom,
          prenom: req.user.prenom,
          email: req.user.email,
          role: req.user.role,
          points: req.user.points
        }
      });
    }

    res.render('dashboard/classement', {
      title: 'Classement des citoyens',
      classement,
      position,
      totalCitoyens,
      user: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', {
      title: 'Erreur',
      message: 'Erreur lors du chargement du classement',
      error: { status: 500 },
      user: req.user
    });
  }
};

// API pour récupérer les données des graphiques
exports.getChartData = async (req, res) => {
  try {
    const type = req.query.type;
    let data;

    switch (type) {
      case 'volume':
        data = await statisticsService.volumeParPeriode();
        break;
      case 'types':
        data = await statisticsService.repartitionParType();
        break;
      case 'agents':
        data = await statisticsService.volumeParAgent();
        break;
      case 'validation':
        data = await statisticsService.tauxValidationRefus();
        break;
      default:
        return res.status(400).json({ error: 'Type invalide' });
    }

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors du chargement des données' });
  }
};

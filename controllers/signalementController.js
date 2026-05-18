const Signalement = require('../models/Signalement');
const User = require('../models/User');
const pointsService = require('../services/pointsService');

function wantsJson(req) {
  return (
    req.headers.accept?.includes('application/json') ||
    req.headers['x-client'] === 'mobile' ||
    req.xhr
  );
}

function parseCoordinate(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

// Résumé mobile pour l'écran d'accueil citoyen
exports.getMobileResume = async (req, res) => {
  try {
    if (req.user.role !== 'citoyen') {
      return res.status(403).json({ error: 'Accès réservé aux citoyens' });
    }

    const citoyenId = req.user._id;

    const [
      user,
      totalSignalements,
      signalementsParStatut,
      derniersSignalements,
      positionClassement,
      totalCitoyens
    ] = await Promise.all([
      User.findById(citoyenId).select(
        'nom prenom email points nombreSignalements historiquePoints createdAt'
      ),
      Signalement.countDocuments({ citoyen: citoyenId }),
      Signalement.aggregate([
        { $match: { citoyen: citoyenId } },
        {
          $group: {
            _id: '$statut',
            count: { $sum: 1 }
          }
        }
      ]),
      Signalement.find({ citoyen: citoyenId })
        .populate('agent', 'nom prenom')
        .sort({ updatedAt: -1 })
        .limit(5)
        .select(
          'description typeEncombrant statut adresse ville photo pointsAttribues createdAt updatedAt historique'
        ),
      pointsService.getPosition(citoyenId),
      User.countDocuments({ role: 'citoyen' })
    ]);

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    const statistiquesSignalements = {
      total: totalSignalements,
      signale: 0,
      valide: 0,
      en_cours: 0,
      collecte: 0,
      refuse: 0
    };

    signalementsParStatut.forEach(({ _id, count }) => {
      statistiquesSignalements[_id] = count;
    });

    const dernieresActivites = derniersSignalements.map((signalement) => {
      const derniereEtape = signalement.historique?.[signalement.historique.length - 1];

      return {
        signalementId: signalement._id,
        statut: signalement.statut,
        commentaire: derniereEtape?.commentaire || null,
        date: derniereEtape?.date || signalement.updatedAt,
        typeEncombrant: signalement.typeEncombrant,
        adresse: signalement.adresse
      };
    });

    return res.json({
      profil: {
        _id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        points: user.points,
        nombreSignalements: user.nombreSignalements,
        positionClassement,
        totalCitoyens,
        createdAt: user.createdAt
      },
      statistiquesSignalements,
      derniersSignalements,
      dernieresActivites
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'Erreur lors du chargement du résumé mobile'
    });
  }
};

// Liste des signalements (pour les citoyens)
exports.getSignalements = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const query = {};

    // Les citoyens ne voient que leurs signalements
    if (req.user.role === 'citoyen') {
      query.citoyen = req.user._id;
    }

    if (req.query.statut) {
      query.statut = req.query.statut;
    }

    const signalements = await Signalement.find(query)
      .populate('citoyen', 'nom prenom email')
      .populate('agent', 'nom prenom')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Signalement.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    if (wantsJson(req)) {
      return res.json({
        signalements,
        pagination: {
          currentPage: page,
          totalPages,
          total,
          limit,
        },
      });
    }

    return res.render('signalements/list', {
      title: 'Mes Signalements',
      signalements,
      currentPage: page,
      totalPages,
      user: req.user,
    });
  } catch (error) {
    console.error(error);

    if (wantsJson(req)) {
      return res
        .status(500)
        .json({ error: 'Erreur lors du chargement des signalements' });
    }

    return res.status(500).render('error', {
      title: 'Erreur',
      message: 'Erreur lors du chargement des signalements',
      error: { status: 500 },
      user: req.user,
    });
  }
};

// Page de création de signalement
exports.getCreateSignalement = (req, res) => {
  res.render('signalements/create', {
    title: 'Nouveau Signalement',
    user: req.user,
    error: null,
  });
};

// Créer un signalement
exports.postCreateSignalement = async (req, res) => {
  try {
    const {
      description,
      typeEncombrant,
      adresse,
      ville,
      codePostal,
      latitude,
      longitude,
    } = req.body;

    if (!description || !typeEncombrant || !adresse) {
      if (wantsJson(req)) {
        return res
          .status(400)
          .json({ error: 'Tous les champs obligatoires doivent être remplis' });
      }

      return res.render('signalements/create', {
        title: 'Nouveau Signalement',
        user: req.user,
        error: 'Tous les champs obligatoires doivent être remplis',
      });
    }

    const parsedLatitude = parseCoordinate(latitude);
    const parsedLongitude = parseCoordinate(longitude);

    if (
      (latitude !== undefined && latitude !== '' && parsedLatitude === null) ||
      (longitude !== undefined && longitude !== '' && parsedLongitude === null)
    ) {
      if (wantsJson(req)) {
        return res
          .status(400)
          .json({ error: 'Coordonnées GPS invalides' });
      }

      return res.render('signalements/create', {
        title: 'Nouveau Signalement',
        user: req.user,
        error: 'Coordonnées GPS invalides',
      });
    }

    const photo = req.file ? `/uploads/${req.file.filename}` : null;

    const signalement = await Signalement.create({
      description,
      typeEncombrant,
      adresse,
      ville: ville || 'Amiens',
      codePostal: codePostal || '80000',
      photo,
      citoyen: req.user._id,
      statut: 'signale',
      latitude: parsedLatitude,
      longitude: parsedLongitude,
      location:
        parsedLatitude !== null && parsedLongitude !== null
          ? {
              type: 'Point',
              coordinates: [parsedLongitude, parsedLatitude],
            }
          : undefined,
    });

    if (wantsJson(req)) {
      return res.status(201).json({ signalement });
    }

    return res.redirect('/signalements/' + signalement._id);
  } catch (error) {
    console.error(error);

    if (wantsJson(req)) {
      return res
        .status(500)
        .json({ error: 'Erreur lors de la création du signalement' });
    }

    return res.render('signalements/create', {
      title: 'Nouveau Signalement',
      user: req.user,
      error: 'Erreur lors de la création du signalement',
    });
  }
};

// Détails d'un signalement
exports.getSignalement = async (req, res) => {
  try {
    const signalement = await Signalement.findById(req.params.id)
      .populate('citoyen', 'nom prenom email telephone')
      .populate('agent', 'nom prenom email')
      .populate('historique.agent', 'nom prenom');

    if (!signalement) {
      if (wantsJson(req)) {
        return res.status(404).json({ error: 'Signalement non trouvé' });
      }

      return res.status(404).render('error', {
        title: 'Non trouvé',
        message: 'Signalement non trouvé',
        error: { status: 404 },
        user: req.user,
      });
    }

    // Vérifier les permissions
    if (
      req.user.role === 'citoyen' &&
      signalement.citoyen._id.toString() !== req.user._id.toString()
    ) {
      if (wantsJson(req)) {
        return res.status(403).json({ error: 'Accès refusé' });
      }

      return res.status(403).render('error', {
        title: 'Accès refusé',
        message: 'Vous ne pouvez voir que vos propres signalements',
        error: { status: 403 },
        user: req.user,
      });
    }

    if (wantsJson(req)) {
      return res.json({ signalement });
    }

    return res.render('signalements/detail', {
      title: 'Détails du Signalement',
      signalement,
      user: req.user,
    });
  } catch (error) {
    console.error(error);

    if (wantsJson(req)) {
      return res
        .status(500)
        .json({ error: 'Erreur lors du chargement du signalement' });
    }

    return res.status(500).render('error', {
      title: 'Erreur',
      message: 'Erreur lors du chargement du signalement',
      error: { status: 500 },
      user: req.user,
    });
  }
};

// Changer le statut (agents et gestionnaires uniquement)
exports.changerStatut = async (req, res) => {
  try {
    const { statut, commentaire } = req.body;
    const signalement = await Signalement.findById(req.params.id).populate(
      'citoyen'
    );

    if (!signalement) {
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    await signalement.changerStatut(statut, commentaire, req.user._id);

    // Si le statut passe à "validé", attribuer les points
    if (statut === 'valide') {
      const { total, details } = await pointsService.calculerPoints(
        signalement,
        signalement.citoyen
      );

      signalement.pointsAttribues = total;
      signalement.detailsPoints = details;
      await signalement.save();

      await pointsService.attribuerPoints(
        signalement.citoyen._id,
        signalement._id,
        total,
        details
      );
    }

    if (wantsJson(req)) {
      return res.json({
        success: true,
        signalementId: signalement._id,
        statut,
      });
    }

    return res.redirect('/admin/signalements/' + signalement._id);
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: 'Erreur lors du changement de statut' });
  }
};

// Assigner un agent
exports.assignerAgent = async (req, res) => {
  try {
    const { agentId } = req.body;
    const signalement = await Signalement.findById(req.params.id);

    if (!signalement) {
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    const agent = await User.findById(agentId);
    if (!agent || !['agent', 'gestionnaire'].includes(agent.role)) {
      return res.status(400).json({ error: 'Agent invalide' });
    }

    signalement.agent = agentId;
    signalement.historique.push({
      statut: signalement.statut,
      date: new Date(),
      commentaire: `Assigné à ${agent.prenom} ${agent.nom}`,
      agent: req.user._id,
    });

    await signalement.save();

    if (wantsJson(req)) {
      return res.json({
        success: true,
        signalementId: signalement._id,
        agentId,
      });
    }

    return res.redirect('/admin/signalements/' + signalement._id);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erreur lors de l'assignation" });
  }
};

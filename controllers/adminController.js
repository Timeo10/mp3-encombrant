const Signalement = require('../models/Signalement');
const User = require('../models/User');
function wantsJson(req) {
  return (
    req.headers.accept?.includes('application/json') ||
    req.headers['x-client'] === 'mobile' ||
    req.xhr
  );
}
// Dashboard admin - liste des signalements avec filtres
exports.getSignalements = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 15;
    const skip = (page - 1) * limit;

    // Construire la requête avec filtres
    let query = {};
    
    if (req.query.statut) {
      query.statut = req.query.statut;
    }
    
    if (req.query.type) {
      query.typeEncombrant = req.query.type;
    }
    
    if (req.query.agent) {
      query.agent = req.query.agent;
    }

    if (req.query.search) {
      query.$or = [
        { description: { $regex: req.query.search, $options: 'i' } },
        { adresse: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const signalements = await Signalement.find(query)
      .populate('citoyen', 'nom prenom email')
      .populate('agent', 'nom prenom')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Signalement.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    // Récupérer la liste des agents pour le filtre
    const agents = await User.find({ 
      role: { $in: ['agent', 'gestionnaire'] },
      actif: true
    }).select('nom prenom');

    if (wantsJson(req)) {
      return res.json({
        signalements,
        agents,
        pagination: {
          currentPage: page,
          totalPages,
          total,
          limit
        },
        filters: req.query
      });
    }
    
    return res.render('admin/signalements', {
      title: 'Gestion des Signalements',
      signalements,
      agents,
      currentPage: page,
      totalPages,
      filters: req.query,
      user: req.user
    });
    
  } catch (error) {
    console.error(error);
  
    if (wantsJson(req)) {
      return res.status(500).json({ error: 'Erreur lors du chargement des signalements' });
    }
  
    return res.status(500).render('error', {
      title: 'Erreur',
      message: 'Erreur lors du chargement des signalements',
      error: { status: 500 },
      user: req.user
    });
  }
  
};

// Détail d'un signalement (admin)
exports.getSignalement = async (req, res) => {
  try {
    const signalement = await Signalement.findById(req.params.id)
      .populate('citoyen', 'nom prenom email telephone points')
      .populate('agent', 'nom prenom email')
      .populate('historique.agent', 'nom prenom');

      if (!signalement) {
        if (wantsJson(req)) return res.status(404).json({ error: 'Signalement non trouvé' });
        return res.status(404).render('error', {
          title: 'Erreur',
          message: 'Signalement non trouvé',
          error: { status: 404 },
          user: req.user
        });
      }
      

    // Récupérer la liste des agents
    const agents = await User.find({ 
      role: { $in: ['agent', 'gestionnaire'] },
      actif: true
    }).select('nom prenom');

    if (wantsJson(req)) {
      return res.json({ signalement, agents });
    }
    
    return res.render('admin/signalement-detail', {
      title: 'Détails du Signalement',
      signalement,
      agents,
      user: req.user
    });
    
  } catch (error) {
    console.error(error);
    if (wantsJson(req)) return res.status(500).json({ error: 'Erreur lors du chargement du signalement' });

    res.status(500).render('error', {
      title: 'Erreur',
      message: 'Erreur lors du chargement du signalement',
      error: { status: 500 },
      user: req.user
    });
  }
};

// Gestion des utilisateurs
exports.getUtilisateurs = async (req, res) => {
  try {
    const role = req.query.role || 'all';
    let query = {};
    
    if (role !== 'all') {
      query.role = role;
    }

    const utilisateurs = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

      if (wantsJson(req)) {
        return res.json({
          utilisateurs,
          filterRole: role
        });
      }
      
      return res.render('admin/utilisateurs', {
        title: 'Gestion des Utilisateurs',
        utilisateurs,
        filterRole: role,
        user: req.user
      });
      
  } catch (error) {
    console.error(error);
    if (wantsJson(req)) return res.status(500).json({ error: 'Erreur lors du chargement des utilisateurs' });

    res.status(500).render('error', {
      title: 'Erreur',
      message: 'Erreur lors du chargement des utilisateurs',
      error: { status: 500 },
      user: req.user
    });
  }
};

// Activer/Désactiver un utilisateur
exports.toggleUtilisateur = async (req, res) => {
  try {
    const utilisateur = await User.findById(req.params.id);
    
    if (!utilisateur) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    // Ne pas permettre de se désactiver soi-même
    if (utilisateur._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ error: 'Vous ne pouvez pas vous désactiver vous-même' });
    }

    utilisateur.actif = !utilisateur.actif;
    await utilisateur.save();

    res.json({ 
      success: true, 
      actif: utilisateur.actif 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la modification' });
  }
};

// Créer un agent/gestionnaire
exports.getCreateAgent = (req, res) => {
  res.render('admin/create-agent', {
    title: 'Créer un Agent',
    user: req.user,
    error: null
  });
};

exports.postCreateAgent = async (req, res) => {
  try {
    const { nom, prenom, email, password, role, telephone } = req.body;

    // Validation
    if (!nom || !prenom || !email || !password || !role) {
      if (wantsJson(req)) return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis' });
      return res.render('admin/create-agent', {
        title: 'Créer un Agent',
        user: req.user,
        error: 'Tous les champs obligatoires doivent être remplis'
      });
    }
    

    if (!['agent', 'gestionnaire'].includes(role)) {
      if (wantsJson(req)) return res.status(400).json({ error: 'Rôle invalide' });
      return res.render('admin/create-agent', {
        title: 'Créer un Agent',
        user: req.user,
        error: 'Rôle invalide'
      });
    }
    

    // Vérifier si l'email existe
    if (!['agent', 'gestionnaire'].includes(role)) {
      if (wantsJson(req)) return res.status(400).json({ error: 'Rôle invalide' });
      return res.render('admin/create-agent', {
        title: 'Créer un Agent',
        user: req.user,
        error: 'Rôle invalide'
      });
    }

    // Créer l'utilisateur
    await User.create({
      nom,
      prenom,
      email,
      password,
      role,
      telephone
    });

    if (wantsJson(req)) {
      return res.status(201).json({ success: true });
    }
    
    return res.redirect('/admin/utilisateurs');
  } catch (error) {
    console.error(error);
    res.render('admin/create-agent', {
      title: 'Créer un Agent',
      user: req.user,
      error: 'Erreur lors de la création'
    });
  }
};

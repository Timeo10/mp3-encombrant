const User = require('../models/User');
const jwt = require('jsonwebtoken');
const pointsService = require('../services/pointsService');


function wantsJson(req) {
  return (
    req.headers.accept?.includes('application/json') ||
    req.headers['x-client'] === 'mobile' ||
    req.xhr
  );
}
// Générer un token JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

// Page de connexion
exports.getLogin = (req, res) => {
  if (req.cookies.token) {
    return res.redirect('/');
  }
  res.render('auth/login', { 
    title: 'Connexion',
    error: null
  });
};

// Page d'inscription
exports.getRegister = (req, res) => {
  if (req.cookies.token) {
    return res.redirect('/');
  }
  res.render('auth/register', { 
    title: 'Inscription',
    error: null
  });
};

// Traiter la connexion
exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const isJson = wantsJson(req);

    // Validation
    if (!email || !password) {
      if (isJson) return res.status(400).json({ error: 'Veuillez fournir un email et un mot de passe' });
      return res.render('auth/login', { title: 'Connexion', error: 'Veuillez fournir un email et un mot de passe' });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      if (isJson) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
      return res.render('auth/login', { title: 'Connexion', error: 'Email ou mot de passe incorrect' });
    }

    if (!user.actif) {
      if (isJson) return res.status(403).json({ error: 'Votre compte a été désactivé' });
      return res.render('auth/login', { title: 'Connexion', error: 'Votre compte a été désactivé' });
    }

    const token = generateToken(user._id);

    // ✅ MOBILE => JSON (pas de cookie)
    if (isJson) {
      return res.json({
        token,
        user: {
          _id: user._id,
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          role: user.role,
          points: user.points,
          actif: user.actif,
        },
      });
    }

    // ✅ WEB => cookie + redirect (inchangé)
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.redirect('/');
  } catch (error) {
    console.error(error);
    if (wantsJson(req)) return res.status(500).json({ error: 'Erreur lors de la connexion' });
    return res.render('auth/login', { title: 'Connexion', error: 'Erreur lors de la connexion' });
  }
};


// Traiter l'inscription
exports.postRegister = async (req, res) => {
  try {
    const { nom, prenom, email, password, password2, telephone, adresse } = req.body;
    const isJson = wantsJson(req);

    if (!nom || !prenom || !email || !password) {
      if (isJson) return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis' });
      return res.render('auth/register', { title: 'Inscription', error: 'Tous les champs obligatoires doivent être remplis' });
    }

    if (password !== password2) {
      if (isJson) return res.status(400).json({ error: 'Les mots de passe ne correspondent pas' });
      return res.render('auth/register', { title: 'Inscription', error: 'Les mots de passe ne correspondent pas' });
    }

    if (password.length < 6) {
      if (isJson) return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
      return res.render('auth/register', { title: 'Inscription', error: 'Le mot de passe doit contenir au moins 6 caractères' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (isJson) return res.status(409).json({ error: 'Cet email est déjà utilisé' });
      return res.render('auth/register', { title: 'Inscription', error: 'Cet email est déjà utilisé' });
    }

    const user = await User.create({
      nom, prenom, email, password, telephone, adresse, role: 'citoyen'
    });

    const token = generateToken(user._id);

    // ✅ MOBILE => JSON
    if (isJson) {
      return res.status(201).json({
        token,
        user: {
          _id: user._id,
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          role: user.role,
          points: user.points,
          actif: user.actif,
        },
      });
    }

    // ✅ WEB => cookie + redirect
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.redirect('/');
  } catch (error) {
    console.error(error);
    if (wantsJson(req)) return res.status(500).json({ error: 'Erreur lors de l’inscription' });
    return res.render('auth/register', { title: 'Inscription', error: "Erreur lors de l'inscription" });
  }
};

// Déconnexion
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/auth/login');
};

// Page de profil
// Page de profil
exports.getProfile = async (req, res) => {
  try {
    const [user, positionClassement, totalCitoyens] = await Promise.all([
      User.findById(req.user._id)
        .populate({
          path: 'historiquePoints.signalementId',
          select: 'description typeEncombrant createdAt'
        }),
      req.user.role === 'citoyen' ? pointsService.getPosition(req.user._id) : Promise.resolve(null),
      req.user.role === 'citoyen' ? User.countDocuments({ role: 'citoyen' }) : Promise.resolve(0)
    ]);

    if (!user) {
      if (wantsJson(req)) {
        return res.status(404).json({ error: 'Utilisateur introuvable' });
      }

      return res.status(404).render('error', {
        title: 'Erreur',
        message: 'Utilisateur introuvable',
        error: { status: 404 },
        user: req.user
      });
    }

    // ✅ MOBILE => JSON
    if (wantsJson(req)) {
      return res.json({
        user: {
          _id: user._id,
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          telephone: user.telephone,
          adresse: user.adresse,
          role: user.role,
          points: user.points,
          actif: user.actif,
          nombreSignalements: user.nombreSignalements,
          positionClassement,
          totalCitoyens,
          createdAt: user.createdAt,
          historiquePoints: user.historiquePoints || [],
        }
      });
    }

    // ✅ WEB => vue EJS
    return res.render('auth/profile', {
      title: 'Mon Profil',
      user,
      positionClassement,
      totalCitoyens
    });
  } catch (error) {
    console.error(error);

    if (wantsJson(req)) {
      return res.status(500).json({ error: 'Erreur lors du chargement du profil' });
    }

    return res.status(500).render('error', {
      title: 'Erreur',
      message: 'Erreur lors du chargement du profil',
      error: { status: 500 },
      user: req.user
    });
  }
};

const jwt = require('jsonwebtoken');
const User = require('../models/User');

function wantsJson(req) {
  return (
    req.headers.accept?.includes('application/json') ||
    req.headers['x-client'] === 'mobile' ||
    req.xhr
  );
}

// Vérifier si l'utilisateur est authentifié
exports.protect = async (req, res, next) => {
  try {
    let token;

    // cookie (web)
    if (req.cookies?.token) {
      token = req.cookies.token;
    }
    // bearer (mobile)
    else if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      if (wantsJson(req)) {
        return res.status(401).json({ error: 'Non authentifié' });
      }
      return res.redirect('/auth/login');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.actif) {
      // web -> clean cookie
      res.clearCookie('token');

      if (wantsJson(req)) {
        return res.status(401).json({ error: 'Compte invalide' });
      }
      return res.redirect('/auth/login');
    }

    req.user = user;
    next();
  } catch (error) {
    res.clearCookie('token');

    if (wantsJson(req)) {
      return res.status(401).json({ error: 'Token invalide' });
    }
    return res.redirect('/auth/login');
  }
};

// Vérifier les rôles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      if (wantsJson(req)) {
        return res.status(403).json({ error: 'Accès refusé' });
      }
      return res.status(403).render('error', {
        title: 'Accès refusé',
        message: 'Vous n\'avez pas les permissions pour accéder à cette page',
        error: { status: 403 },
        user: req.user
      });
    }
    next();
  };
};

// Middleware pour les vues - ajoute l'utilisateur à toutes les vues
exports.setUserInViews = async (req, res, next) => {
  try {
    let token;

    if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');

      if (user && user.actif) {
        res.locals.user = user;
      }
    }
  } catch (error) {
    
  }

  next();
};

require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/database');
const { setUserInViews } = require('./middlewares/auth');

// Connexion à la base de données
connectDB();

const app = express();
app.use(cors({
  origin: '*',
  methods: ['GET','POST','PATCH','PUT','DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
// Configuration du moteur de templates
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Middleware pour ajouter l'utilisateur aux vues
app.use(setUserInViews);

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/signalements', require('./routes/signalements'));
app.use('/admin', require('./routes/admin'));
app.use('/', require('./routes/dashboard'));

// Route par défaut (404)
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page non trouvée',
    message: 'La page que vous recherchez n\'existe pas',
    error: { status: 404 },
    user: res.locals.user
  });
});

// Gestionnaire d'erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).render('error', {
    title: 'Erreur',
    message: err.message || 'Une erreur est survenue',
    error: err,
    user: res.locals.user
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`Environnement: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;

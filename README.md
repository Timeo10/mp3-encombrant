# MP3 - Application de Gestion des Encombrants

Application monolithique Node.js + Express pour la gestion des encombrants de la ville d'Amiens.

## 📋 Table des matières

- [Présentation](#présentation)
- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Installation](#installation)
- [Utilisation](#utilisation)
- [Documentation technique](#documentation-technique)
- [Tests](#tests)
- [Licence](#licence)

## 🎯 Présentation

Cette application permet aux citoyens de signaler des encombrants et aux agents municipaux de gérer ces signalements. Elle intègre un système de récompense par points et des statistiques avancées utilisant MapReduce.

### Utilisateurs types

- **Citoyens** : Créent des signalements et accumulent des points
- **Agents** : Traitent et collectent les encombrants
- **Gestionnaires** : Supervisent l'activité et analysent les statistiques

## ✨ Fonctionnalités

### Module Signalements
- Création de signalements avec photo
- Suivi du statut (signalé, validé, en cours, collecté, refusé)
- Historisation complète des transitions
- Géolocalisation textuelle

### Module Utilisateurs
- Authentification sécurisée (JWT + cookies)
- Gestion des rôles et permissions
- Système de points pour les citoyens
- Profils utilisateurs

### Système de Points
- Points de base : 10 points par signalement validé
- Bonus photo : +5 points
- Bonus régularité : +15 points (3+ signalements/mois)
- Bonus zone prioritaire : +20 points
- Historique complet des points

### Module Administration
- Liste filtrable des signalements
- Assignation des agents
- Gestion des comptes utilisateurs
- Modification des statuts avec workflow

### Module Statistiques (MapReduce)
1. **Volume de signalements par période** : Analyse mensuelle
2. **Délais moyens entre statuts** : Temps de traitement
3. **Taux de validation vs refus** : Indicateurs de qualité
4. **Répartition par types** : Distribution des encombrants
5. **Classement des citoyens** : Top contributeurs
6. **Volume traité par agent** : Performance individuelle

### Dashboard
- KPI en temps réel
- Graphiques interactifs (Chart.js)
- Tableaux de synthèse
- Comparatifs temporels

## 🏗️ Architecture

### Stack Technique
- **Backend** : Node.js + Express
- **Base de données** : MongoDB + Mongoose
- **Templates** : EJS
- **Authentification** : JWT + bcryptjs
- **Upload** : Multer
- **Graphiques** : Chart.js

### Structure du projet
```
mp3-encombrants/
├── app.js                  # Point d'entrée
├── config/
│   └── database.js        # Configuration MongoDB
├── controllers/           # Logique métier
│   ├── authController.js
│   ├── signalementController.js
│   ├── adminController.js
│   └── dashboardController.js
├── models/               # Modèles Mongoose
│   ├── User.js
│   └── Signalement.js
├── routes/              # Routes Express
│   ├── auth.js
│   ├── signalements.js
│   ├── admin.js
│   └── dashboard.js
├── services/            # Services métier
│   ├── pointsService.js
│   └── statisticsService.js
├── middlewares/         # Middlewares
│   ├── auth.js
│   └── upload.js
├── views/              # Templates EJS
│   ├── auth/
│   ├── signalements/
│   ├── admin/
│   ├── dashboard/
│   └── partials/
├── public/             # Assets statiques
│   ├── css/
│   ├── js/
│   ├── images/
│   └── uploads/
└── scripts/
    └── seed.js         # Données de test
```

## 🚀 Installation

### Prérequis
- Node.js 18+ 
- MongoDB 6+
- npm ou yarn

### Étapes d'installation

1. **Cloner le projet**
```bash
git clone <url-du-repo>
cd mp3-encombrants
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer les variables d'environnement**
```bash
cp .env.example .env
# Éditer le fichier .env avec vos paramètres
```

Variables importantes :
```env
MONGODB_URI=mongodb://localhost:27017/mp3-encombrants
PORT=3000
SESSION_SECRET=votre_secret_session
JWT_SECRET=votre_secret_jwt
POINTS_PAR_SIGNALEMENT=10
BONUS_PHOTO=5
BONUS_REGULARITE=15
BONUS_ZONE_PRIORITAIRE=20
```

4. **Démarrer MongoDB**
```bash
# Sous Linux/Mac
mongod

# Sous Windows
net start MongoDB
```

5. **Peupler la base de données**
```bash
npm run seed
```

Cette commande crée des utilisateurs de test :
- Gestionnaire : marie.dubois@amiens.fr / password123
- Agents : pierre.martin@amiens.fr, sophie.bernard@amiens.fr / password123
- Citoyens : jean.durand@email.com, etc. / password123

6. **Démarrer l'application**
```bash
# Mode production
npm start

# Mode développement (avec nodemon)
npm run dev
```

7. **Accéder à l'application**
Ouvrir : http://localhost:3000

## 📖 Utilisation

### Connexion

1. Accéder à http://localhost:3000/auth/login
2. Utiliser un des comptes créés par le seed
3. Naviguer selon votre rôle

### Workflow Citoyen

1. **S'inscrire** : Créer un compte citoyen
2. **Créer un signalement** : 
   - Décrire l'encombrant
   - Ajouter une photo (bonus +5 pts)
   - Indiquer l'adresse
3. **Suivre le statut** : Consulter l'évolution
4. **Gagner des points** : Accumuler des récompenses

### Workflow Agent

1. **Consulter les signalements** : Liste avec filtres
2. **Valider un signalement** : Attribution automatique des points
3. **Prendre en charge** : Passer en "en cours"
4. **Collecter** : Marquer comme "collecté"
5. **Refuser si nécessaire** : Avec commentaire

### Workflow Gestionnaire

1. **Superviser l'activité** : Dashboard avec KPI
2. **Analyser les statistiques** : Graphiques et MapReduce
3. **Gérer les utilisateurs** : Activer/désactiver
4. **Créer des agents** : Nouveaux comptes

## 📊 Documentation Technique

### Système de Points

Le calcul des points se fait automatiquement lors de la validation :

```javascript
Points = Points de base (10)
       + Bonus photo (5 si présent)
       + Bonus régularité (15 si 3+ signalements/mois)
       + Bonus zone prioritaire (20 si applicable)
```

### Statuts des Signalements

1. **signalé** : Nouveau signalement
2. **validé** : Vérifié par un agent → Attribution des points
3. **en_cours** : Collecte en cours
4. **collecté** : Encombrant récupéré
5. **refusé** : Signalement non conforme

### API MapReduce

Les statistiques utilisent les pipelines d'agrégation MongoDB :

```javascript
// Exemple : Volume par période
db.signalements.aggregate([
  {
    $group: {
      _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
      count: { $sum: 1 }
    }
  }
])
```

### Sécurité

- Mots de passe hashés avec bcrypt (10 rounds)
- JWT pour l'authentification
- Cookies HttpOnly et Secure
- Validation des données entrantes
- Upload sécurisé (types de fichiers, taille limitée)
- Protection CSRF sur les formulaires

## 🧪 Tests

Pour tester l'application :

1. **Créer des données de test**
```bash
npm run seed
```

2. **Tester les rôles**
- Citoyen : Créer plusieurs signalements
- Agent : Traiter des signalements
- Gestionnaire : Consulter les stats

3. **Tester le système de points**
- Créer un signalement sans photo : 10 pts
- Créer un signalement avec photo : 15 pts
- Créer 3+ signalements dans le mois : bonus régularité

## 📝 Livrables

### Livrables techniques
- ✅ Code source complet du monolithe
- ✅ Jeu de données initial (seed.js)
- ✅ Documentation technique (ce fichier)
- ✅ Manuel utilisateur (MANUEL_UTILISATEUR.md)

### Livrables pédagogiques
- ✅ Dossier de conception du dashboard
- ✅ Documentation du système de points
- ✅ Journal de version (CHANGELOG.md)

## 🤝 Contribution

Pour contribuer au projet :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/amelioration`)
3. Commit les changements (`git commit -m 'Ajout fonctionnalité'`)
4. Push vers la branche (`git push origin feature/amelioration`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est développé pour la ville d'Amiens dans le cadre du projet MP3.

## 👥 Auteurs

Développé par Timéo Ladan - LA MANU

## 📞 Support

Pour toute question :
- Email : support@amiens.fr
- Documentation : /docs
- Issues : GitHub Issues

---

**Version** : 1.0.0  
**Dernière mise à jour** : Janvier 2026

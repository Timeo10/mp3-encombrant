# 🚀 Guide de Démarrage Rapide - MP3 Encombrants

## Installation en 5 minutes

### Prérequis
- ✅ Node.js 18+ installé
- ✅ MongoDB 6+ installé et démarré
- ✅ Terminal/Console

### Étapes

```bash
# 1. Se placer dans le dossier du projet
cd mp3-encombrants

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement (optionnel, valeurs par défaut OK)
# Éditer le fichier .env si besoin

# 4. Peupler la base de données avec des données de test
npm run seed

# 5. Démarrer l'application
npm start
```

### Accès à l'application

🌐 **URL** : http://localhost:3000

### Comptes de test

#### 👔 Gestionnaire (accès complet)
- Email : `marie.dubois@amiens.fr`
- Mot de passe : `password123`

#### 👷 Agents (traitement des signalements)
- Email : `pierre.martin@amiens.fr` ou `sophie.bernard@amiens.fr`
- Mot de passe : `password123`

#### 👤 Citoyens (création de signalements)
- Email : `jean.durand@email.com` (ou claire.petit, thomas.leroy, emma.moreau)
- Mot de passe : `password123`

## Test rapide du système

### 1. Connexion Citoyen
1. Se connecter avec `jean.durand@email.com`
2. Cliquer sur "Nouveau Signalement"
3. Remplir le formulaire et ajouter une photo
4. Soumettre → Voir le signalement créé

### 2. Connexion Agent
1. Se déconnecter et se reconnecter avec `pierre.martin@amiens.fr`
2. Aller sur "Dashboard" → voir les statistiques
3. Cliquer sur "Signalements"
4. Cliquer sur "Voir" un signalement en statut "signalé"
5. Cliquer sur "Valider" → Les points sont attribués automatiquement !

### 3. Vérification Points
1. Se déconnecter et se reconnecter avec le citoyen
2. Aller sur "Profil" → Voir les points gagnés
3. Consulter l'historique détaillé

### 4. Consultation Dashboard (Gestionnaire)
1. Se connecter avec `marie.dubois@amiens.fr`
2. Dashboard affiche :
   - KPI en temps réel
   - Graphiques d'activité
   - Top citoyens
   - Performance des agents

## Structure du projet

```
mp3-encombrants/
├── README.md                    ⭐ Documentation principale
├── MANUEL_UTILISATEUR.md        📖 Guide utilisateur complet
├── CHANGELOG.md                 📝 Journal des versions
├── CONCEPTION_DASHBOARD.md      📊 Design du dashboard
├── SYSTEME_POINTS.md           🎯 Documentation des points
├── app.js                       🚀 Point d'entrée
├── package.json                 📦 Dépendances
├── .env                         🔧 Configuration
├── config/                      ⚙️ Configuration DB
├── controllers/                 🎮 Logique métier
├── models/                      📋 Modèles Mongoose
├── routes/                      🛣️ Routes Express
├── services/                    🔨 Services (points, stats)
├── middlewares/                 🛡️ Auth, upload
├── views/                       🖼️ Templates EJS
├── public/                      🎨 CSS, JS, images
└── scripts/                     🔧 Script de seed
```

## Fonctionnalités principales

### ✅ Implémenté

- [x] Authentification sécurisée (JWT)
- [x] 3 rôles : Citoyen, Agent, Gestionnaire
- [x] CRUD Signalements complet
- [x] Upload de photos (max 5MB)
- [x] Workflow de statuts (5 états)
- [x] Système de points avec 4 bonus
- [x] Historique complet
- [x] 6 analyses MapReduce
- [x] Dashboard avec graphiques (Chart.js)
- [x] Administration des utilisateurs
- [x] Design responsive
- [x] Documentation complète

## Commandes utiles

```bash
# Démarrer en mode développement (auto-reload)
npm run dev

# Démarrer en mode production
npm start

# Repeupler la base de données
npm run seed

# Voir les logs MongoDB (si problème)
mongod --dbpath /chemin/vers/data
```

## Résolution de problèmes

### MongoDB ne démarre pas
```bash
# Linux/Mac
sudo service mongod start

# Windows
net start MongoDB

# Ou vérifier le chemin des données
mongod --dbpath C:\data\db
```

### Port 3000 déjà utilisé
Modifier dans `.env` :
```env
PORT=3001
```

### Erreur d'installation npm
```bash
# Nettoyer et réinstaller
rm -rf node_modules package-lock.json
npm install
```

### Problème de connexion DB
Vérifier dans `.env` :
```env
MONGODB_URI=mongodb://localhost:27017/mp3-encombrants
```

## Documentation détaillée

| Fichier | Contenu |
|---------|---------|
| `README.md` | Installation, architecture, utilisation |
| `MANUEL_UTILISATEUR.md` | Guide par rôle avec captures |
| `CHANGELOG.md` | Historique des versions |
| `CONCEPTION_DASHBOARD.md` | Design et choix techniques |
| `SYSTEME_POINTS.md` | Règles et calcul des points |

## Technologies utilisées

- **Backend** : Node.js + Express
- **Base de données** : MongoDB + Mongoose
- **Templates** : EJS
- **Authentification** : JWT + bcryptjs
- **Upload** : Multer
- **Graphiques** : Chart.js
- **CSS** : Custom (responsive)

## Conformité cahier des charges

### ✅ Exigences respectées

| Exigence | Status |
|----------|--------|
| Architecture monolithique | ✅ Implémenté |
| Node.js + Express | ✅ Implémenté |
| MongoDB unique | ✅ Implémenté |
| Templates EJS | ✅ Implémenté |
| Module Signalements | ✅ Complet |
| Module Utilisateurs (3 rôles) | ✅ Complet |
| Système de points | ✅ Avec 4 bonus |
| Module Administration | ✅ Complet |
| 3+ traitements MapReduce | ✅ 6 implémentés |
| Dashboard avec graphiques | ✅ Complet |
| Sécurité (JWT, validation) | ✅ Implémenté |
| Upload sécurisé | ✅ Implémenté |
| Documentation technique | ✅ Complète |
| Manuel utilisateur | ✅ Complet |
| Script de seed | ✅ Fonctionnel |

## Prochaines étapes

1. **Tester l'application** avec les comptes fournis
2. **Créer des signalements** pour voir le système de points
3. **Explorer le dashboard** pour les statistiques
4. **Consulter la documentation** pour plus de détails

## Support

📧 Email : support@amiens.fr
📚 Documentation : Fichiers MD dans le projet
🐛 Issues : Reporter via GitHub

---

**Version** : 1.0.0  
**Date** : Janvier 2026  
**Projet** : MP3 - Application de Gestion des Encombrants  
**Client** : Ville d'Amiens

Bon développement ! 🚀

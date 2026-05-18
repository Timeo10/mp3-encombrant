# Manuel Utilisateur - MP3 Encombrants

## Table des matières

1. [Introduction](#introduction)
2. [Premiers pas](#premiers-pas)
3. [Guide Citoyen](#guide-citoyen)
4. [Guide Agent](#guide-agent)
5. [Guide Gestionnaire](#guide-gestionnaire)
6. [FAQ](#faq)

## Introduction

### Qu'est-ce que MP3 Encombrants ?

MP3 Encombrants est une application web qui permet aux citoyens d'Amiens de signaler des encombrants à collecter et aux services municipaux de gérer ces signalements efficacement.

### Qui peut utiliser l'application ?

- **Citoyens** : Tous les résidents d'Amiens peuvent créer un compte
- **Agents municipaux** : Personnel chargé de la collecte
- **Gestionnaires** : Superviseurs du service

## Premiers pas

### 1. Création de compte (Citoyens)

1. Rendez-vous sur http://localhost:3000
2. Cliquez sur "S'inscrire"
3. Remplissez le formulaire :
   - Nom et prénom
   - Email valide
   - Téléphone (optionnel)
   - Adresse complète
   - Mot de passe (minimum 6 caractères)
4. Cliquez sur "S'inscrire"

### 2. Connexion

1. Allez sur http://localhost:3000/auth/login
2. Entrez votre email et mot de passe
3. Cliquez sur "Se connecter"

### 3. Navigation

Une fois connecté, vous verrez :
- **Menu en haut** : Navigation principale
- **Badge de rôle** : Indique votre niveau d'accès
- **Points** (citoyens uniquement) : Votre score actuel

## Guide Citoyen

### Créer un signalement

#### Étape 1 : Accéder au formulaire
- Cliquez sur "Nouveau Signalement" dans le menu
- Ou allez sur "Mes Signalements" > "Nouveau signalement"

#### Étape 2 : Remplir les informations

**Champs obligatoires** (marqués d'un *)
- **Description** : Décrivez l'encombrant (min. 10 caractères)
  - Exemple : "Canapé 3 places en tissu gris, dimensions environ 2m x 1m"
- **Type d'encombrant** : Choisissez dans la liste
  - Meuble
  - Électroménager
  - Électronique
  - Matériel de jardin
  - Déchet de construction
  - Vêtement
  - Autre
- **Adresse** : Lieu exact de l'encombrant

**Champs optionnels**
- **Photo** : Ajoutez une image (JPG, PNG, GIF, WEBP max 5MB)
- **Ville** : Par défaut "Amiens"
- **Code postal** : Par défaut "80000"

#### Étape 3 : Soumettre
- Cliquez sur "Créer le signalement"
- Vous serez redirigé vers les détails du signalement

### Suivre mes signalements

1. Allez sur "Mes Signalements"
2. Consultez la liste avec :
   - Date de création
   - Description (résumé)
   - Type d'encombrant
   - Statut actuel
   - Points gagnés

3. Cliquez sur "Voir" pour les détails complets

### Comprendre les statuts

- 🔵 **Signalé** : Nouveau, en attente de validation
- 🟢 **Validé** : Vérifié par un agent → Vous gagnez vos points !
- 🟡 **En cours** : L'équipe est en route
- ✅ **Collecté** : Encombrant récupéré avec succès
- 🔴 **Refusé** : Signalement non conforme (voir commentaire)

### Système de points

#### Comment gagner des points ?

**Points de base** : 10 points
- Attribués automatiquement quand votre signalement est validé

**Bonus photo** : +5 points
- Ajoutez une photo claire de l'encombrant

**Bonus régularité** : +15 points
- Si vous avez fait 3 signalements ou plus dans les 30 derniers jours

**Bonus zone prioritaire** : +20 points
- Déterminé automatiquement selon l'adresse

#### À quoi servent les points ?

- Classement des citoyens les plus actifs
- Reconnaissance de votre contribution
- Futures récompenses possibles

#### Consulter mes points

1. Voir en haut à droite : badge avec votre total
2. Aller sur "Profil" pour l'historique détaillé

### Mon profil

Accédez à votre profil via le menu "Profil" :
- Informations personnelles
- Total de points
- Historique détaillé des points
- Nombre de signalements créés

## Guide Agent

### Tableau de bord

Après connexion, vous accédez au dashboard avec :
- **Statistiques rapides**
  - Signalements en attente
  - Collectes en cours
  - Collectes terminées
- **Graphiques** de performance
- **Top citoyens**

### Gérer les signalements

#### Accéder à la liste

1. Cliquez sur "Signalements" dans le menu
2. Utilisez les filtres :
   - Par statut
   - Par type d'encombrant
   - Par agent
   - Recherche par texte

#### Traiter un signalement

1. Cliquez sur "Voir" sur un signalement
2. Consultez les informations :
   - Détails de l'encombrant
   - Photo (si disponible)
   - Informations du citoyen
   - Historique complet

3. **Actions possibles** :

   **Valider** (statut: signalé → validé)
   - Vérifiez les informations
   - Cliquez sur "Valider"
   - Ajoutez un commentaire
   - ✅ Les points sont attribués automatiquement

   **Prendre en charge** (validé → en cours)
   - Assignez-vous le signalement
   - Cliquez sur "En cours"
   - Partez collecter l'encombrant

   **Marquer comme collecté** (en cours → collecté)
   - Une fois sur place et après collecte
   - Cliquez sur "Collecté"
   - Ajoutez un commentaire de confirmation

   **Refuser** (signalé → refusé)
   - Si le signalement n'est pas conforme
   - Cliquez sur "Refuser"
   - **Important** : Expliquez la raison dans le commentaire

#### Assigner un agent

Si vous êtes gestionnaire ou si le signalement n'est pas assigné :
1. Dans les détails du signalement
2. Sélectionnez un agent dans la liste
3. Cliquez sur "Assigner"

### Bonnes pratiques

✅ **À faire**
- Valider rapidement les signalements conformes
- Ajouter des commentaires clairs
- Mettre à jour le statut en temps réel
- Communiquer avec le citoyen si nécessaire

❌ **À éviter**
- Refuser sans explication
- Laisser des signalements en attente trop longtemps
- Oublier de changer le statut après collecte

## Guide Gestionnaire

### Dashboard avancé

En plus des fonctionnalités agent, vous avez accès à :
- **Statistiques détaillées**
- **Analyse MapReduce**
- **Performance des agents**
- **Gestion des utilisateurs**

### Consulter les statistiques

1. Cliquez sur "Statistiques" dans le menu
2. Consultez :
   - Volume de signalements par mois
   - Délais moyens de traitement
   - Taux de validation vs refus
   - Répartition par types
   - Top citoyens
   - Performance par agent

### Gestion des utilisateurs

#### Accéder à la liste

1. Cliquez sur "Utilisateurs"
2. Filtrez par rôle :
   - Citoyens
   - Agents
   - Gestionnaires

#### Actions sur les utilisateurs

**Activer/Désactiver un compte**
- Cliquez sur le bouton à côté de l'utilisateur
- Confirme l'action
- ⚠️ Impossible de se désactiver soi-même

**Créer un agent/gestionnaire**
1. Cliquez sur "Créer un agent"
2. Remplissez le formulaire :
   - Informations personnelles
   - Email (unique)
   - Mot de passe
   - Rôle (Agent ou Gestionnaire)
3. Cliquez sur "Créer"

### Analyser les performances

#### KPI disponibles

1. **Volume d'activité**
   - Signalements par période
   - Évolution mensuelle
   - Tendances

2. **Délais de traitement**
   - Signalé → Validé (objectif : < 24h)
   - Validé → En cours (objectif : < 48h)
   - En cours → Collecté (objectif : < 72h)

3. **Qualité**
   - Taux de validation (objectif : > 80%)
   - Taux de refus (objectif : < 20%)

4. **Performance individuelle**
   - Nombre de signalements traités
   - Taux de réussite
   - Signalements en cours

#### Export des données

Les graphiques sont interactifs :
- Survolez pour voir les détails
- Cliquez sur la légende pour filtrer

## FAQ

### Questions Citoyens

**Q : Combien de temps pour la collecte ?**
R : En moyenne 3-5 jours après validation. Vous recevrez des notifications à chaque étape.

**Q : Puis-je modifier un signalement ?**
R : Non, une fois créé, contactez le service si besoin de modification.

**Q : Pourquoi mon signalement est refusé ?**
R : Consultez le commentaire de l'agent. Raisons courantes :
- Informations insuffisantes
- Photo manquante ou floue
- Type d'encombrant non géré
- Adresse incorrecte

**Q : À quoi servent mes points ?**
R : Reconnaissance de votre contribution citoyenne et classement.

**Q : Puis-je signaler plusieurs encombrants ?**
R : Oui ! Créez un signalement par type/lieu pour faciliter la collecte.

### Questions Agents

**Q : Comment prioriser les signalements ?**
R : Utilisez les filtres par date, zone prioritaire, et type.

**Q : Puis-je me désassigner ?**
R : Oui, en assignant un autre agent ou le gestionnaire peut réassigner.

**Q : Que faire si l'encombrant n'est plus là ?**
R : Marquez comme collecté avec commentaire "Déjà enlevé".

### Questions Techniques

**Q : Quel navigateur utiliser ?**
R : Chrome, Firefox, Safari, Edge (versions récentes).

**Q : L'application fonctionne sur mobile ?**
R : Oui, le design est responsive.

**Q : J'ai oublié mon mot de passe ?**
R : Contactez l'administrateur : support@amiens.fr

**Q : Taille max des photos ?**
R : 5 MB par photo.

**Q : Formats d'images acceptés ?**
R : JPG, JPEG, PNG, GIF, WEBP

## Assistance

### Contact

**Service technique**
- Email : support@amiens.fr
- Tél : 03 XX XX XX XX
- Horaires : Lun-Ven 9h-17h

**Service collecte**
- Email : encombrants@amiens.fr
- Tél : 03 XX XX XX XX

### Signaler un bug

1. Notez la page où le problème survient
2. Faites une capture d'écran si possible
3. Contactez le support avec :
   - Description du problème
   - Ce que vous faisiez
   - Navigateur utilisé
   - Capture d'écran

---

**Version du manuel** : 1.0.0  
**Dernière mise à jour** : Janvier 2026

# Documentation du Système de Points

## Vue d'ensemble

Le système de points est un mécanisme de gamification qui récompense les citoyens pour leurs signalements de qualité. Il encourage la participation active et fidélise les utilisateurs.

## Table des matières

1. [Objectifs](#objectifs)
2. [Règles d'attribution](#règles-dattribution)
3. [Architecture technique](#architecture-technique)
4. [Calcul des points](#calcul-des-points)
5. [Historique et traçabilité](#historique-et-traçabilité)
6. [Classement](#classement)
7. [Évolutions futures](#évolutions-futures)

## Objectifs

### Objectifs métier

1. **Engagement citoyen**
   - Augmenter le nombre de signalements
   - Fidéliser les utilisateurs actifs
   - Améliorer la couverture territoriale

2. **Qualité des signalements**
   - Encourager les signalements complets (avec photo)
   - Récompenser la régularité
   - Prioriser les zones stratégiques

3. **Communication**
   - Valoriser les citoyens contributeurs
   - Transparence sur les contributions
   - Sentiment d'appartenance communautaire

### Objectifs utilisateur

1. **Reconnaissance**
   - Voir sa contribution valorisée
   - Être dans le classement
   - Recevoir des récompenses

2. **Motivation**
   - Défis personnels (atteindre X points)
   - Compétition amicale avec autres citoyens
   - Débloquer des badges (futur)

3. **Utilité**
   - Points échangeables (futur)
   - Avantages municipaux (futur)
   - Statut de "super citoyen" (futur)

## Règles d'attribution

### 1. Points de base

**Valeur** : 10 points

**Condition** : Signalement validé par un agent

**Justification**
- Récompense systématique pour tout signalement conforme
- Encourage la participation de tous
- Valeur facilement compréhensible

**Moment d'attribution**
- Lors du passage du statut "signalé" à "validé"
- Attribution automatique par le système
- Irréversible (même si statut change après)

### 2. Bonus photo

**Valeur** : +5 points (50% de bonus)

**Condition** : Photo uploadée avec le signalement

**Justification**
- Photo = meilleure qualité du signalement
- Facilite le travail des agents
- Réduit les allers-retours

**Critères techniques**
- Format : JPG, JPEG, PNG, GIF, WEBP
- Taille max : 5 MB
- Une seule photo par signalement

**Calcul**
```javascript
if (signalement.photo) {
  points += 5;
  details.bonusPhoto = 5;
}
```

### 3. Bonus régularité

**Valeur** : +15 points (150% de bonus)

**Conditions cumulatives**
1. Au moins 3 signalements validés dans les 30 derniers jours
2. Nouveau signalement validé

**Justification**
- Récompense les citoyens actifs régulièrement
- Encourage la fidélité à long terme
- Identifier les "super citoyens"

**Mécanisme de calcul**
```javascript
const joursDifference = (new Date() - citoyen.dernierSignalement) / (1000 * 60 * 60 * 24);

if (joursDifference <= 30 && citoyen.nombreSignalements >= 3) {
  points += 15;
  details.bonusRegularite = 15;
}
```

**Exemple de scénario**
```
Citoyen A :
- 15 janvier : Signalement 1 validé → 10 pts
- 28 janvier : Signalement 2 validé → 10 pts
- 5 février : Signalement 3 validé → 10 pts
- 12 février : Signalement 4 validé → 10 + 15 = 25 pts (bonus régularité!)
```

### 4. Bonus zone prioritaire

**Valeur** : +20 points (200% de bonus)

**Condition** : Signalement dans une zone définie comme prioritaire

**Justification**
- Incite à signaler dans les quartiers sensibles
- Équilibre territorial de la collecte
- Optimisation logistique

**Définition d'une zone prioritaire**
- Configuré en base de données par les gestionnaires
- Critères possibles :
  - Quartiers avec peu de signalements
  - Zones d'événements spéciaux
  - Secteurs à problèmes récurrents
  - Opérations de nettoyage ciblées

**Mécanisme**
```javascript
if (signalement.zonePrioritaire) {
  points += 20;
  details.bonusZone = 20;
}
```

**Note** : Dans la version actuelle, le champ `zonePrioritaire` est un booléen. Une évolution future pourrait utiliser la géolocalisation automatique.

### Récapitulatif des points

| Type | Valeur | Condition | Cumul max |
|------|--------|-----------|-----------|
| Base | 10 pts | Toujours | 10 pts |
| Photo | +5 pts | Photo présente | 15 pts |
| Régularité | +15 pts | 3+ signalements/30j | 30 pts |
| Zone prioritaire | +20 pts | Zone définie | 50 pts |
| **MAXIMUM** | **50 pts** | Tous bonus | **50 pts** |

### Cas de non-attribution

**Signalement refusé**
- Aucun point attribué
- Raison ajoutée dans l'historique
- Citoyen informé via l'interface

**Signalement en attente**
- Points non encore attribués
- Attribution au moment de la validation

**Signalement supprimé** (futur)
- Points non retirés si déjà validé
- Évite la frustration utilisateur

## Architecture technique

### Modèle de données

**Collection Users**
```javascript
{
  _id: ObjectId,
  nom: String,
  prenom: String,
  email: String,
  role: 'citoyen',
  
  // Système de points
  points: Number,              // Total cumulé
  nombreSignalements: Number,  // Compteur
  dernierSignalement: Date,    // Pour bonus régularité
  
  historiquePoints: [{
    signalementId: ObjectId,
    points: Number,
    raison: String,
    date: Date
  }]
}
```

**Collection Signalements**
```javascript
{
  _id: ObjectId,
  description: String,
  photo: String,
  statut: String,
  citoyen: ObjectId,
  
  // Points attribués
  pointsAttribues: Number,
  detailsPoints: {
    base: Number,
    bonusPhoto: Number,
    bonusRegularite: Number,
    bonusZone: Number
  }
}
```

### Service PointsService

**Localisation** : `services/pointsService.js`

**Méthodes principales**

```javascript
class PointsService {
  // Calcule les points pour un signalement
  async calculerPoints(signalement, citoyen)
  
  // Attribue les points à un citoyen
  async attribuerPoints(citoyenId, signalementId, points, details)
  
  // Récupère le classement
  async getClassement(limite = 10)
}
```

### Flux d'attribution

```
┌─────────────────────────────────────────────┐
│ 1. Agent valide le signalement              │
│    (statut: signalé → validé)               │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│ 2. Controller appelle PointsService         │
│    calculerPoints(signalement, citoyen)     │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│ 3. Calcul des points avec bonus             │
│    - Base: 10                               │
│    - Photo: +5 si présente                  │
│    - Régularité: +15 si conditions OK       │
│    - Zone: +20 si prioritaire               │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│ 4. Mise à jour Signalement                  │
│    signalement.pointsAttribues = total      │
│    signalement.detailsPoints = details      │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│ 5. Mise à jour User                         │
│    user.points += total                     │
│    user.historiquePoints.push(...)          │
│    user.nombreSignalements++                │
│    user.dernierSignalement = now            │
└─────────────────────────────────────────────┘
```

## Calcul des points

### Code source

**Fichier** : `services/pointsService.js`

```javascript
async calculerPoints(signalement, citoyen) {
  let points = this.pointsBase; // 10
  const details = {
    base: this.pointsBase,
    bonusPhoto: 0,
    bonusRegularite: 0,
    bonusZone: 0
  };

  // Bonus photo
  if (signalement.photo) {
    points += this.bonusPhoto;
    details.bonusPhoto = this.bonusPhoto;
  }

  // Bonus régularité
  if (citoyen.dernierSignalement) {
    const joursDifference = Math.floor(
      (new Date() - citoyen.dernierSignalement) / (1000 * 60 * 60 * 24)
    );
    
    if (joursDifference <= 30 && citoyen.nombreSignalements >= 3) {
      points += this.bonusRegularite;
      details.bonusRegularite = this.bonusRegularite;
    }
  }

  // Bonus zone prioritaire
  if (signalement.zonePrioritaire) {
    points += this.bonusZone;
    details.bonusZone = this.bonusZone;
  }

  return {
    total: points,
    details
  };
}
```

### Configuration

Les valeurs des points sont configurables via `.env` :

```env
POINTS_PAR_SIGNALEMENT=10
BONUS_PHOTO=5
BONUS_REGULARITE=15
BONUS_ZONE_PRIORITAIRE=20
```

**Avantage** : Ajustement facile sans modification du code

### Exemples de calcul

**Exemple 1 : Signalement minimal**
```
Input:
- Description: "Canapé à collecter"
- Photo: Non
- Citoyen: Premier signalement
- Zone: Normale

Calcul:
Base: 10 pts
Total: 10 pts
```

**Exemple 2 : Signalement avec photo**
```
Input:
- Description: "Canapé à collecter"
- Photo: Oui
- Citoyen: Premier signalement
- Zone: Normale

Calcul:
Base: 10 pts
Photo: +5 pts
Total: 15 pts
```

**Exemple 3 : Citoyen régulier**
```
Input:
- Description: "Canapé à collecter"
- Photo: Oui
- Citoyen: 4e signalement en 25 jours
- Zone: Normale

Calcul:
Base: 10 pts
Photo: +5 pts
Régularité: +15 pts (3+ signalements en <30j)
Total: 30 pts
```

**Exemple 4 : Maximum de points**
```
Input:
- Description: "Encombrants multiples"
- Photo: Oui
- Citoyen: 5e signalement en 20 jours
- Zone: Prioritaire

Calcul:
Base: 10 pts
Photo: +5 pts
Régularité: +15 pts
Zone prioritaire: +20 pts
Total: 50 pts 🏆
```

## Historique et traçabilité

### Pourquoi l'historique ?

1. **Transparence** : Le citoyen voit d'où viennent ses points
2. **Audit** : Traçabilité complète pour les gestionnaires
3. **Motivation** : Progression visible
4. **Debug** : Facilite le support technique

### Structure de l'historique

```javascript
historiquePoints: [{
  signalementId: ObjectId("..."),
  points: 30,
  raison: "Signalement validé (10 pts base, +5 photo, +15 régularité)",
  date: ISODate("2026-01-28T10:30:00Z")
}]
```

### Affichage dans le profil

**Page** : `/auth/profile`

**Format**
```
┌──────────────────────────────────────────────┐
│ Mon Historique de Points                     │
├──────────────────────────────────────────────┤
│ 28/01/2026 - Signalement #4                  │
│ +30 points                                   │
│ Signalement validé (10 base, +5 photo,      │
│ +15 régularité)                              │
├──────────────────────────────────────────────┤
│ 15/01/2026 - Signalement #3                  │
│ +15 points                                   │
│ Signalement validé (10 base, +5 photo)      │
└──────────────────────────────────────────────┘
```

## Classement

### Top 10 Citoyens

**Localisation** : Dashboard principal

**Calcul** : MapReduce via `statisticsService.classementCitoyens(10)`

**Critères de tri**
1. Points totaux (décroissant)
2. En cas d'égalité : nombre de signalements (décroissant)
3. En cas d'égalité : date d'inscription (croissant)

**Affichage**
```
Rang | Nom           | Email            | Points | Signalements | Moyenne
-----|---------------|------------------|--------|--------------|--------
🏆 1 | Jean Durand   | jean@email.com   | 150    | 12           | 12.5
🥈 2 | Claire Petit  | claire@email.com | 135    | 10           | 13.5
🥉 3 | Thomas Leroy  | thomas@email.com | 120    | 8            | 15.0
```

### Gamification du classement

**Badges visuels**
- 🏆 Or : 1ère place
- 🥈 Argent : 2ème place
- 🥉 Bronze : 3ème place
- Numéro : 4-10

**Mise en valeur**
- Top 3 avec couleurs différentes
- Badge "points" jaune pour les totaux
- Tri visuel par colonnes

## Évolutions futures

### Phase 2 : Niveaux et badges

**Niveaux de citoyens**
```
Niveau 1 : Citoyen débutant (0-49 pts)
Niveau 2 : Citoyen actif (50-199 pts)
Niveau 3 : Citoyen engagé (200-499 pts)
Niveau 4 : Super citoyen (500-999 pts)
Niveau 5 : Champion (1000+ pts)
```

**Badges déblocables**
- 🎯 Précision : 10 signalements validés d'affilée
- 📸 Photographe : 20 signalements avec photo
- ⚡ Rapidité : 5 signalements en 1 semaine
- 🌟 Régularité : 3 mois consécutifs avec 3+ signalements
- 🏆 Champion mensuel : Top 1 du mois

### Phase 3 : Récompenses tangibles

**Points échangeables**
- 500 pts = 10€ crédit sur la taxe d'ordures ménagères
- 1000 pts = Carte de stationnement gratuit (1 mois)
- 2000 pts = Pass transports en commun (3 mois)

**Événements spéciaux**
- Double points pendant "Semaine de la propreté"
- Défis communautaires (objectif quartier = bonus pour tous)
- Loterie mensuelle (1 billet par 100 pts)

### Phase 4 : Social et partage

**Fonctionnalités sociales**
- Partager ses accomplissements sur réseaux sociaux
- Défier un ami (qui signalera le plus ce mois ?)
- Groupes/équipes (par quartier, par entreprise)
- Feed d'activité des autres citoyens

**Leaderboards avancés**
- Par quartier
- Par mois
- Par type d'encombrant
- Hall of fame (tous les temps)

### Phase 5 : IA et personnalisation

**Recommandations personnalisées**
- "Il y a des encombrants signalés près de chez vous"
- "Vous êtes à 15 pts du prochain niveau !"
- "Bonus x2 dans votre quartier cette semaine"

**Prédictions**
- "À ce rythme, vous serez Top 3 ce mois"
- "Plus que 2 signalements pour le bonus régularité"

## Configuration et administration

### Modifier les valeurs des points

**Fichier** : `.env`

```env
POINTS_PAR_SIGNALEMENT=10    # Base
BONUS_PHOTO=5                 # Photo
BONUS_REGULARITE=15           # Régularité
BONUS_ZONE_PRIORITAIRE=20     # Zone
```

**Redémarrage nécessaire** : Oui (relire .env)

### Définir des zones prioritaires

**Actuellement** : Manuel via MongoDB

```javascript
db.signalements.updateMany(
  { adresse: { $regex: /Rue de la République/i } },
  { $set: { zonePrioritaire: true } }
)
```

**Futur** : Interface admin dédiée

### Réinitialiser les points (admin)

**Cas d'usage** : Nouvelle saison, nouvelle année

**Script**
```javascript
// scripts/reset-points.js
await User.updateMany(
  { role: 'citoyen' },
  { 
    $set: { 
      points: 0,
      nombreSignalements: 0,
      historiquePoints: []
    }
  }
);
```

**⚠️ Attention** : Sauvegarder avant !

## Support et FAQ

### Questions fréquentes

**Q : Puis-je perdre des points ?**
R : Non, les points ne sont jamais retirés, même en cas de refus ultérieur.

**Q : Les points expirent-ils ?**
R : Non, ils sont permanents dans la version actuelle. Une expiration annuelle pourrait être ajoutée.

**Q : Que se passe-t-il en cas d'égalité au classement ?**
R : Départage par nombre de signalements, puis ancienneté.

**Q : Puis-je voir l'historique d'un autre citoyen ?**
R : Non, seul votre propre historique est visible (confidentialité).

**Q : Comment sont attribués les bonus ?**
R : Automatiquement par le système lors de la validation.

### Contact technique

Pour toute question sur le système de points :
- Email : dev@amiens.fr
- Documentation : Ce fichier
- Code source : `services/pointsService.js`

---

**Version** : 1.0.0  
**Auteur** : Équipe MP3  
**Date** : Janvier 2026

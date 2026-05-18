const User = require('../models/User');

class PointsService {
  constructor() {
    this.pointsBase = parseInt(process.env.POINTS_PAR_SIGNALEMENT) || 10;
    this.bonusPhoto = parseInt(process.env.BONUS_PHOTO) || 5;
    this.bonusRegularite = parseInt(process.env.BONUS_REGULARITE) || 15;
    this.bonusZone = parseInt(process.env.BONUS_ZONE_PRIORITAIRE) || 20;
    this.classementSort = { points: -1, nombreSignalements: -1, createdAt: 1, _id: 1 };
  }

  /**
   * Calcule les points pour un signalement
   * @param {Object} signalement - Le signalement
   * @param {Object} citoyen - L'utilisateur citoyen
   * @returns {Object} Détails des points
   */
  async calculerPoints(signalement, citoyen) {
    let points = this.pointsBase;
    const details = {
      base: this.pointsBase,
      bonusPhoto: 0,
      bonusRegularite: 0,
      bonusZone: 0
    };

    // Bonus pour photo
    if (signalement.photo) {
      points += this.bonusPhoto;
      details.bonusPhoto = this.bonusPhoto;
    }

    // Bonus pour régularité (si signalement dans les 30 derniers jours)
    if (citoyen.dernierSignalement) {
      const joursDifference = Math.floor(
        (new Date() - citoyen.dernierSignalement) / (1000 * 60 * 60 * 24)
      );
      
      if (joursDifference <= 30 && citoyen.nombreSignalements >= 3) {
        points += this.bonusRegularite;
        details.bonusRegularite = this.bonusRegularite;
      }
    }

    // Bonus pour zone prioritaire
    if (signalement.zonePrioritaire) {
      points += this.bonusZone;
      details.bonusZone = this.bonusZone;
    }

    return {
      total: points,
      details
    };
  }

  /**
   * Attribuer les points à un citoyen
   * @param {String} citoyenId - ID du citoyen
   * @param {String} signalementId - ID du signalement
   * @param {Number} points - Nombre de points
   * @param {Object} details - Détails des points
   */
  async attribuerPoints(citoyenId, signalementId, points, details) {
    const citoyen = await User.findById(citoyenId);
    
    if (!citoyen) {
      throw new Error('Citoyen non trouvé');
    }

    let raison = `Signalement validé (${details.base} pts base`;
    if (details.bonusPhoto > 0) raison += `, +${details.bonusPhoto} photo`;
    if (details.bonusRegularite > 0) raison += `, +${details.bonusRegularite} régularité`;
    if (details.bonusZone > 0) raison += `, +${details.bonusZone} zone prioritaire`;
    raison += ')';

    await citoyen.ajouterPoints(points, signalementId, raison);
    
    // Mise à jour des stats du citoyen
    citoyen.dernierSignalement = new Date();
    citoyen.nombreSignalements += 1;
    await citoyen.save();

    return citoyen;
  }

  /**
   * Obtenir le classement des citoyens
   * @param {Number} limite - Nombre de citoyens à retourner
   */
  async getClassement(limite = 10) {
    return await User.find({ role: 'citoyen' })
      .sort(this.classementSort)
      .limit(limite)
      .select('nom prenom email points nombreSignalements createdAt');
  }

  /**
   * Obtenir la position d'un citoyen dans le classement global
   * @param {String} citoyenId - ID du citoyen
   */
  async getPosition(citoyenId) {
    const citoyen = await User.findOne({ _id: citoyenId, role: 'citoyen' })
      .select('points nombreSignalements createdAt');

    if (!citoyen) {
      return null;
    }

    const citoyensDevant = await User.countDocuments({
      role: 'citoyen',
      $or: [
        { points: { $gt: citoyen.points } },
        {
          points: citoyen.points,
          nombreSignalements: { $gt: citoyen.nombreSignalements }
        },
        {
          points: citoyen.points,
          nombreSignalements: citoyen.nombreSignalements,
          createdAt: { $lt: citoyen.createdAt }
        },
        {
          points: citoyen.points,
          nombreSignalements: citoyen.nombreSignalements,
          createdAt: citoyen.createdAt,
          _id: { $lt: citoyen._id }
        }
      ]
    });

    return citoyensDevant + 1;
  }

  /**
   * Obtenir le classement et la position d'un citoyen
   * @param {String} citoyenId - ID du citoyen
   * @param {Number} limite - Nombre de citoyens à retourner
   */
  async getClassementAvecPosition(citoyenId, limite = 10) {
    const [classement, position, totalCitoyens] = await Promise.all([
      this.getClassement(limite),
      this.getPosition(citoyenId),
      User.countDocuments({ role: 'citoyen' })
    ]);

    return {
      classement,
      position,
      totalCitoyens
    };
  }
}

module.exports = new PointsService();

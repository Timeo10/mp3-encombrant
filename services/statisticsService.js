const mongoose = require('mongoose');
const Signalement = require('../models/Signalement');

class StatisticsService {
  /**
   * MapReduce 1: Volume de signalements par période (mois)
   */
  async volumeParPeriode() {
    const pipeline = [
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 },
          valides: {
            $sum: {
              $cond: [{ $eq: ['$statut', 'valide'] }, 1, 0]
            }
          },
          refuses: {
            $sum: {
              $cond: [{ $eq: ['$statut', 'refuse'] }, 1, 0]
            }
          },
          collectes: {
            $sum: {
              $cond: [{ $eq: ['$statut', 'collecte'] }, 1, 0]
            }
          }
        }
      },
      {
        $sort: { '_id.year': -1, '_id.month': -1 }
      },
      {
        $limit: 12
      }
    ];

    const results = await Signalement.aggregate(pipeline);
    
    return results.map(r => ({
      periode: `${r._id.month}/${r._id.year}`,
      total: r.count,
      valides: r.valides,
      refuses: r.refuses,
      collectes: r.collectes
    }));
  }

  /**
   * MapReduce 2: Délais moyens entre les statuts
   */
  async delaisMoyens() {
    const signalements = await Signalement.find({
      statut: { $in: ['collecte', 'refuse'] }
    }).select('historique statut');

    const delais = {
      signaleAValide: [],
      valideAEnCours: [],
      enCoursACollecte: []
    };

    signalements.forEach(sig => {
      const hist = sig.historique;
      
      // Trouver les transitions
      for (let i = 0; i < hist.length - 1; i++) {
        const current = hist[i];
        const next = hist[i + 1];
        const delai = (new Date(next.date) - new Date(current.date)) / (1000 * 60 * 60); // en heures

        if (current.statut === 'signale' && next.statut === 'valide') {
          delais.signaleAValide.push(delai);
        } else if (current.statut === 'valide' && next.statut === 'en_cours') {
          delais.valideAEnCours.push(delai);
        } else if (current.statut === 'en_cours' && next.statut === 'collecte') {
          delais.enCoursACollecte.push(delai);
        }
      }
    });

    const moyenne = (arr) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

    return {
      signaleAValide: {
        moyenne: moyenne(delais.signaleAValide).toFixed(2),
        nombre: delais.signaleAValide.length
      },
      valideAEnCours: {
        moyenne: moyenne(delais.valideAEnCours).toFixed(2),
        nombre: delais.valideAEnCours.length
      },
      enCoursACollecte: {
        moyenne: moyenne(delais.enCoursACollecte).toFixed(2),
        nombre: delais.enCoursACollecte.length
      }
    };
  }

  /**
   * MapReduce 3: Taux de refus vs validation
   */
  async tauxValidationRefus() {
    const pipeline = [
      {
        $group: {
          _id: '$statut',
          count: { $sum: 1 }
        }
      }
    ];

    const results = await Signalement.aggregate(pipeline);
    
    const stats = {
      total: 0,
      signale: 0,
      valide: 0,
      en_cours: 0,
      collecte: 0,
      refuse: 0
    };

    results.forEach(r => {
      stats[r._id] = r.count;
      stats.total += r.count;
    });

    stats.tauxValidation = stats.total > 0 ? ((stats.valide + stats.en_cours + stats.collecte) / stats.total * 100).toFixed(2) : 0;
    stats.tauxRefus = stats.total > 0 ? (stats.refuse / stats.total * 100).toFixed(2) : 0;

    return stats;
  }

  /**
   * MapReduce 4: Répartition par types d'encombrants
   */
  async repartitionParType() {
    const pipeline = [
      {
        $group: {
          _id: '$typeEncombrant',
          count: { $sum: 1 },
          pointsTotaux: { $sum: '$pointsAttribues' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ];

    return await Signalement.aggregate(pipeline);
  }

  /**
   * MapReduce 5: Classement des citoyens par points
   */
  async classementCitoyens(limit = 10) {
    const User = require('../models/User');
    
    const pipeline = [
      {
        $match: { role: 'citoyen' }
      },
      {
        $project: {
          nom: 1,
          prenom: 1,
          email: 1,
          points: 1,
          nombreSignalements: 1,
          moyennePoints: {
            $cond: [
              { $gt: ['$nombreSignalements', 0] },
              { $divide: ['$points', '$nombreSignalements'] },
              0
            ]
          }
        }
      },
      {
        $sort: { points: -1 }
      },
      {
        $limit: limit
      }
    ];

    return await User.aggregate(pipeline);
  }

  /**
   * MapReduce 6: Volume traité par agent
   */
  async volumeParAgent() {
    const pipeline = [
      {
        $match: { agent: { $ne: null } }
      },
      {
        $group: {
          _id: '$agent',
          totalSignalements: { $sum: 1 },
          collectes: {
            $sum: { $cond: [{ $eq: ['$statut', 'collecte'] }, 1, 0] }
          },
          enCours: {
            $sum: { $cond: [{ $eq: ['$statut', 'en_cours'] }, 1, 0] }
          },
          refuses: {
            $sum: { $cond: [{ $eq: ['$statut', 'refuse'] }, 1, 0] }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'agentInfo'
        }
      },
      {
        $unwind: '$agentInfo'
      },
      {
        $project: {
          agent: {
            nom: '$agentInfo.nom',
            prenom: '$agentInfo.prenom',
            email: '$agentInfo.email'
          },
          totalSignalements: 1,
          collectes: 1,
          enCours: 1,
          refuses: 1,
          tauxReussite: {
            $cond: [
              { $gt: ['$totalSignalements', 0] },
              { $multiply: [{ $divide: ['$collectes', '$totalSignalements'] }, 100] },
              0
            ]
          }
        }
      },
      {
        $sort: { totalSignalements: -1 }
      }
    ];

    return await Signalement.aggregate(pipeline);
  }

  /**
   * Obtenir toutes les statistiques
   */
  async getToutesStatistiques() {
    const [
      volumePeriode,
      delais,
      tauxValidation,
      repartitionType,
      classement,
      volumeAgent
    ] = await Promise.all([
      this.volumeParPeriode(),
      this.delaisMoyens(),
      this.tauxValidationRefus(),
      this.repartitionParType(),
      this.classementCitoyens(10),
      this.volumeParAgent()
    ]);

    return {
      volumePeriode,
      delais,
      tauxValidation,
      repartitionType,
      classement,
      volumeAgent
    };
  }
}

module.exports = new StatisticsService();

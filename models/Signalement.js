const mongoose = require('mongoose');

const signalementSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, 'La description est obligatoire'],
      trim: true,
      minlength: [10, 'La description doit contenir au moins 10 caractères'],
    },
    typeEncombrant: {
      type: String,
      required: [true, "Le type d'encombrant est obligatoire"],
      enum: [
        'meuble',
        'electromenager',
        'electronique',
        'materiel_jardin',
        'dechet_construction',
        'vetement',
        'autre',
      ],
    },
    photo: {
      type: String,
      default: null,
    },
    adresse: {
      type: String,
      required: [true, "L'adresse est obligatoire"],
      trim: true,
    },
    ville: {
      type: String,
      default: 'Amiens',
    },
    codePostal: {
      type: String,
      default: '80000',
    },

    // Coordonnees GPS pour la map mobile
    latitude: {
      type: Number,
      default: null,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      default: null,
      min: -180,
      max: 180,
    },

    // Optionnel mais utile si plus tard tu veux faire des recherches geospatiales
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: undefined,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: undefined,
      },
    },

    zonePrioritaire: {
      type: Boolean,
      default: false,
    },
    statut: {
      type: String,
      enum: ['signale', 'valide', 'en_cours', 'collecte', 'refuse'],
      default: 'signale',
    },
    historique: [
      {
        statut: String,
        date: {
          type: Date,
          default: Date.now,
        },
        commentaire: String,
        agent: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      },
    ],
    citoyen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    pointsAttribues: {
      type: Number,
      default: 0,
    },
    detailsPoints: {
      base: Number,
      bonusPhoto: Number,
      bonusRegularite: Number,
      bonusZone: Number,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour les recherches
signalementSchema.index({ statut: 1, createdAt: -1 });
signalementSchema.index({ citoyen: 1 });
signalementSchema.index({ agent: 1 });
signalementSchema.index({ location: '2dsphere' });

// Middleware pour ajouter l'historique lors de la création
signalementSchema.pre('save', function (next) {
  if (this.isNew) {
    this.historique.push({
      statut: this.statut,
      date: new Date(),
      commentaire: 'Signalement créé',
    });
  }

  // Synchroniser location si latitude/longitude sont présentes
  if (
    Number.isFinite(this.latitude) &&
    Number.isFinite(this.longitude)
  ) {
    this.location = {
      type: 'Point',
      coordinates: [this.longitude, this.latitude],
    };
  } else {
    this.location = undefined;
  }

  next();
});

// Méthode pour changer le statut
signalementSchema.methods.changerStatut = async function (
  nouveauStatut,
  commentaire,
  agent
) {
  this.statut = nouveauStatut;
  this.historique.push({
    statut: nouveauStatut,
    date: new Date(),
    commentaire,
    agent,
  });
  await this.save();
};

module.exports = mongoose.model('Signalement', signalementSchema);

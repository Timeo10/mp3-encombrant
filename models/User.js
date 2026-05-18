const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: [true, 'Le nom est obligatoire'],
    trim: true
  },
  prenom: {
    type: String,
    required: [true, 'Le prénom est obligatoire'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'L\'email est obligatoire'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est obligatoire'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['citoyen', 'agent', 'gestionnaire'],
    default: 'citoyen'
  },
  telephone: {
    type: String,
    trim: true
  },
  adresse: {
    type: String,
    trim: true
  },
  points: {
    type: Number,
    default: 0
  },
  historiquePoints: [{
    signalementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Signalement'
    },
    points: Number,
    raison: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  actif: {
    type: Boolean,
    default: true
  },
  dernierSignalement: {
    type: Date
  },
  nombreSignalements: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Hash du mot de passe avant sauvegarde
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Méthode pour ajouter des points
userSchema.methods.ajouterPoints = async function(points, signalementId, raison) {
  this.points += points;
  this.historiquePoints.push({
    signalementId,
    points,
    raison,
    date: new Date()
  });
  await this.save();
};

module.exports = mongoose.model('User', userSchema);

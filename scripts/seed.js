require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Signalement = require('../models/Signalement');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connecté');
  } catch (error) {
    console.error('Erreur de connexion:', error);
    process.exit(1);
  }
};

const AMIENS_POINTS = [
  { adresse: '15 Rue de la République, 80000 Amiens', latitude: 49.8945, longitude: 2.2952 },
  { adresse: '28 Avenue Victor Hugo, 80000 Amiens', latitude: 49.8889, longitude: 2.3018 },
  { adresse: '42 Boulevard Carnot, 80000 Amiens', latitude: 49.8928, longitude: 2.3081 },
  { adresse: '7 Place Gambetta, 80000 Amiens', latitude: 49.8957, longitude: 2.3029 },
  { adresse: '12 Rue des Jacobins, 80000 Amiens', latitude: 49.8933, longitude: 2.3004 },
  { adresse: '3 Rue Flatters, 80000 Amiens', latitude: 49.9014, longitude: 2.2875 },
  { adresse: '55 Chaussée Jules Ferry, 80000 Amiens', latitude: 49.8874, longitude: 2.3131 },
  { adresse: '18 Rue Saint-Leu, 80000 Amiens', latitude: 49.8972, longitude: 2.2987 },
];

const randomFrom = (array) => array[Math.floor(Math.random() * array.length)];

const withSmallOffset = (value) => {
  const offset = (Math.random() - 0.5) * 0.01;
  return Number((value + offset).toFixed(6));
};

const seedData = async () => {
  try {
    await User.deleteMany({});
    await Signalement.deleteMany({});
    console.log('Collections nettoyées');

    const gestionnaire = await User.create({
      nom: 'Dubois',
      prenom: 'Marie',
      email: 'marie.dubois@amiens.fr',
      password: 'password123',
      role: 'gestionnaire',
      telephone: '0322000001',
      actif: true
    });

    const agent1 = await User.create({
      nom: 'Martin',
      prenom: 'Pierre',
      email: 'pierre.martin@amiens.fr',
      password: 'password123',
      role: 'agent',
      telephone: '0322000002',
      actif: true
    });

    const agent2 = await User.create({
      nom: 'Bernard',
      prenom: 'Sophie',
      email: 'sophie.bernard@amiens.fr',
      password: 'password123',
      role: 'agent',
      telephone: '0322000003',
      actif: true
    });

    const citoyens = await User.create([
      {
        nom: 'Durand',
        prenom: 'Jean',
        email: 'jean.durand@email.com',
        password: 'password123',
        role: 'citoyen',
        telephone: '0601020304',
        adresse: '15 Rue de la République, 80000 Amiens',
        points: 0,
        nombreSignalements: 0,
        historiquePoints: [],
        actif: true
      },
      {
        nom: 'Petit',
        prenom: 'Claire',
        email: 'claire.petit@email.com',
        password: 'password123',
        role: 'citoyen',
        telephone: '0602030405',
        adresse: '28 Avenue Victor Hugo, 80000 Amiens',
        points: 0,
        nombreSignalements: 0,
        historiquePoints: [],
        actif: true
      },
      {
        nom: 'Leroy',
        prenom: 'Thomas',
        email: 'thomas.leroy@email.com',
        password: 'password123',
        role: 'citoyen',
        telephone: '0603040506',
        adresse: '42 Boulevard Carnot, 80000 Amiens',
        points: 0,
        nombreSignalements: 0,
        historiquePoints: [],
        actif: true
      },
      {
        nom: 'Moreau',
        prenom: 'Emma',
        email: 'emma.moreau@email.com',
        password: 'password123',
        role: 'citoyen',
        telephone: '0604050607',
        adresse: '7 Place Gambetta, 80000 Amiens',
        points: 0,
        nombreSignalements: 0,
        historiquePoints: [],
        actif: true
      }
    ]);

    console.log('Utilisateurs créés');

    const typesEncombrants = [
      'meuble',
      'electromenager',
      'electronique',
      'materiel_jardin',
      'dechet_construction'
    ];
    const statuts = ['signale', 'valide', 'en_cours', 'collecte', 'refuse'];

    const signalements = [];

    for (let i = 0; i < 30; i++) {
      const citoyen = randomFrom(citoyens);
      const type = randomFrom(typesEncombrants);
      const statut = randomFrom(statuts);
      const point = randomFrom(AMIENS_POINTS);

      const dateCreation = new Date();
      dateCreation.setDate(dateCreation.getDate() - Math.floor(Math.random() * 60));

      const latitude = withSmallOffset(point.latitude);
      const longitude = withSmallOffset(point.longitude);

      const signalement = {
        description: `Encombrant de type ${type} à collecter. ${i % 2 === 0 ? 'En bon état général.' : 'Nécessite une collecte rapide.'}`,
        typeEncombrant: type,
        adresse: point.adresse,
        ville: 'Amiens',
        codePostal: '80000',
        latitude,
        longitude,
        location: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
        zonePrioritaire: Math.random() > 0.7,
        statut,
        citoyen: citoyen._id,
        createdAt: dateCreation,
        historique: [
          {
            statut: 'signale',
            date: dateCreation,
            commentaire: 'Signalement créé'
          }
        ]
      };

      if (statut !== 'signale') {
        signalement.agent = Math.random() > 0.5 ? agent1._id : agent2._id;

        const dateValidation = new Date(dateCreation);
        dateValidation.setHours(dateValidation.getHours() + 2);

        signalement.historique.push({
          statut: 'valide',
          date: dateValidation,
          commentaire: 'Signalement validé',
          agent: signalement.agent
        });

        if (statut === 'en_cours' || statut === 'collecte') {
          const dateEnCours = new Date(dateValidation);
          dateEnCours.setHours(dateEnCours.getHours() + 24);

          signalement.historique.push({
            statut: 'en_cours',
            date: dateEnCours,
            commentaire: 'Collecte en cours',
            agent: signalement.agent
          });
        }

        if (statut === 'collecte') {
          const dateCollecte = new Date(signalement.historique[signalement.historique.length - 1].date);
          dateCollecte.setHours(dateCollecte.getHours() + 48);

          signalement.historique.push({
            statut: 'collecte',
            date: dateCollecte,
            commentaire: 'Encombrant collecté avec succès',
            agent: signalement.agent
          });
        }

        if (statut === 'refuse') {
          signalement.historique = [
            signalement.historique[0],
            {
              statut: 'refuse',
              date: new Date(dateCreation.getTime() + 1000 * 60 * 60 * 3),
              commentaire: 'Signalement refusé - Information insuffisante',
              agent: signalement.agent
            }
          ];
        }

        if (statut === 'valide' || statut === 'en_cours' || statut === 'collecte') {
          let points = 10;
          signalement.detailsPoints = {
            base: 10,
            bonusPhoto: 0,
            bonusRegularite: 0,
            bonusZone: 0
          };

          if (signalement.zonePrioritaire) {
            points += 20;
            signalement.detailsPoints.bonusZone = 20;
          }

          signalement.pointsAttribues = points;

          citoyen.points += points;
          citoyen.nombreSignalements += 1;
          citoyen.historiquePoints.push({
            signalementId: null,
            points,
            raison: `Signalement validé (${points} pts)`,
            date: signalement.historique[1].date
          });
        }
      }

      signalements.push(signalement);
    }

    const signalementsCreated = await Signalement.create(signalements);
    console.log('Signalements créés');

    for (let i = 0; i < citoyens.length; i++) {
      const citoyen = citoyens[i];
      const citoyenSignalements = signalementsCreated.filter(
        (s) => s.citoyen.toString() === citoyen._id.toString()
      );

      let pointsIndex = 0;
      for (let j = 0; j < citoyenSignalements.length && pointsIndex < citoyen.historiquePoints.length; j++) {
        if (citoyenSignalements[j].pointsAttribues > 0) {
          citoyen.historiquePoints[pointsIndex].signalementId = citoyenSignalements[j]._id;
          pointsIndex++;
        }
      }

      await citoyen.save();
    }

    console.log('\n=== Données de test créées avec succès ===\n');
    console.log('Gestionnaire:');
    console.log('  Email: marie.dubois@amiens.fr');
    console.log('  Mot de passe: password123\n');
    console.log('Agents:');
    console.log('  Email: pierre.martin@amiens.fr - Mot de passe: password123');
    console.log('  Email: sophie.bernard@amiens.fr - Mot de passe: password123\n');
    console.log('Citoyens:');
    citoyens.forEach((c) => {
      console.log(`  Email: ${c.email} - Mot de passe: password123`);
    });
    console.log('\n==========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Erreur lors du seed:', error);
    process.exit(1);
  }
};

connectDB().then(() => seedData());

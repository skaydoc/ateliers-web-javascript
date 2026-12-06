const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/vendez-les-votres';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connecté à MongoDB');
  } catch (error) {
    console.error('✗ Erreur de connexion à MongoDB :', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;

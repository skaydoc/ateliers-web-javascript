const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const connectDB = require('./controllers/db.controller');
const { verifyToken } = require('./middleware/auth.middleware');

// Import des routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const itemRoutes = require('./routes/item.routes');

// Import du contrôleur d'achat (route séparée)
const itemController = require('./controllers/item.controller');

const app = express();
const PORT = 4000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Fichiers statiques du client
app.use('/css', express.static(path.join(__dirname, '..', 'client', 'css')));
app.use('/js', express.static(path.join(__dirname, '..', 'client', 'js')));

// Page d'accueil (login/signup)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'index.html'));
});

// Page de l'application (protégée)
app.get('/app', verifyToken, (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'app.html'));
});

// Routes API
app.use('/auth', authRoutes);
app.use('/user', userRoutes);
app.use('/item', itemRoutes);

// Route d'achat (séparée car chemin différent)
app.put('/buy/:itemId', verifyToken, itemController.buy);

// Connexion à la base de données et démarrage du serveur
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✓ Serveur démarré sur http://localhost:${PORT}`);
  });
});

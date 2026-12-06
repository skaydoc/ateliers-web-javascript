/**
 * Serveur HTTP natif + Socket.io pour le jeu Pierre-Feuille-Ciseaux.
 * Sert les fichiers statiques depuis le dossier public/
 * et gere les connexions Socket.io pour le jeu.
 */

var http = require('http');
var fs = require('fs');
var path = require('path');
var Server = require('socket.io').Server;

var socketController = require('./controllers/socketController');
var aiController = require('./controllers/aiController');

var PORT = process.env.PORT || 3000;

// Types MIME pour les fichiers statiques
var MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.png': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

// Dossier des fichiers statiques
var PUBLIC_DIR = path.join(__dirname, 'public');

/**
 * Routes personnalisees : associe un chemin URL a un fichier.
 */
var ROUTES = {
  '/': '/index.html',
  '/about': '/about.html',
  '/pfc': '/pfc.html',
  '/pfcia': '/pfcia.html',
};

/**
 * Cree le serveur HTTP.
 */
var server = http.createServer(function (req, res) {
  // Determiner le chemin du fichier
  var urlPath = req.url.split('?')[0]; // Ignorer les query strings

  // Verifier si c'est une route connue
  if (ROUTES[urlPath]) {
    urlPath = ROUTES[urlPath];
  }

  var filePath = path.join(PUBLIC_DIR, urlPath);

  // Securite : verifier que le chemin est bien dans PUBLIC_DIR
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Acces interdit');
    return;
  }

  // Lire et servir le fichier
  fs.readFile(filePath, function (err, data) {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('Page non trouvee');
      } else {
        res.writeHead(500);
        res.end('Erreur serveur');
      }
      return;
    }

    var ext = path.extname(filePath).toLowerCase();
    var mimeType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': mimeType });
    res.end(data);
  });
});

// Creer l'instance Socket.io
var io = new Server(server);

// Installer les controleurs
socketController.createSocketController(io);
aiController.createAiController(io);

// Demarrer le serveur
server.listen(PORT, function () {
  console.log('Serveur PFC demarre sur http://localhost:' + PORT);
  console.log('  - Accueil :      http://localhost:' + PORT + '/');
  console.log('  - A propos :     http://localhost:' + PORT + '/about');
  console.log('  - Jouer :        http://localhost:' + PORT + '/pfc');
  console.log('  - Jouer vs IA :  http://localhost:' + PORT + '/pfcia');
});

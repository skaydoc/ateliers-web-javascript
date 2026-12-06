# Vendez les vôtres

Application marketplace en page unique (SPA) permettant aux utilisateurs de vendre et acheter des objets.

## Prérequis

- **Node.js** (v18+ recommandé)
- **MongoDB** installé et accessible localement sur le port par défaut (27017)

## Structure du projet

```
marche-occasion/
├── server/                      # Code serveur
│   ├── server.js                # Point d'entrée Express
│   ├── package.json             # Dépendances Node.js
│   ├── controllers/
│   │   ├── db.controller.js     # Connexion MongoDB
│   │   ├── auth.controller.js   # Authentification (signup/login/logout)
│   │   ├── user.controller.js   # Infos utilisateur
│   │   └── item.controller.js   # CRUD objets + achat
│   ├── models/
│   │   ├── user.model.js        # Schéma Mongoose User
│   │   └── item.model.js        # Schéma Mongoose Item
│   ├── routes/
│   │   ├── auth.routes.js       # Routes /auth/*
│   │   ├── user.routes.js       # Routes /user/*
│   │   └── item.routes.js       # Routes /item/*
│   └── middleware/
│       └── auth.middleware.js   # Vérification JWT
├── client/                      # Code client
│   ├── index.html               # Page de connexion/inscription
│   ├── app.html                 # Page SPA principale
│   ├── css/
│   │   └── style.css            # Styles
│   └── js/
│       ├── auth.js              # Logique d'authentification
│       └── app.js               # Logique SPA (fetch, DOM)
└── README.md
```

## Lancer le serveur MongoDB

Assurez-vous que MongoDB est installé puis lancez le service :

```bash
# Windows
mongod

# Linux / macOS
sudo systemctl start mongod
# ou
mongod --dbpath /chemin/vers/data
```

La base de données `vendez-les-votres` sera créée automatiquement au premier lancement de l'application.

## Configurer la signature des sessions

Dans la console PowerShell qui lancera le serveur, générer un secret propre à la session de démonstration. Un changement de secret invalide les cookies précédemment signés.

~~~powershell
$env:JWT_SECRET = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"
~~~

Pour conserver les sessions entre deux lancements, configurer durablement cette valeur dans le gestionnaire de secrets de l’environnement. La connexion MongoDB se règle avec la variable facultative `MONGO_URI`.

## Lancer le serveur web

1. **Installer les dépendances** (à faire une seule fois) :

```bash
cd server
npm ci
```

2. **Démarrer le serveur** :

```bash
cd server
npm start
```

Le serveur démarre sur `http://localhost:4000`.

## Utiliser l'application

1. Ouvrez votre navigateur à l'adresse **http://localhost:4000**
2. **Créez un compte** via l'onglet « Inscription » (login unique, mot de passe, nom affiché)
3. Vous êtes redirigé vers la **page principale** qui affiche :
   - Votre **nom** et votre **solde** dans la barre de navigation
   - Un **formulaire** pour mettre des objets en vente
   - La **liste de vos objets** en vente (avec possibilité de les retirer)
   - La **liste des objets des autres** utilisateurs (avec possibilité d'acheter)
   - Le **dernier objet acheté** (affiché en bannière)

### Fonctionnalités principales

| Action | Description |
|--------|-------------|
| **Inscription** | Création d'un compte avec login unique, mot de passe (haché avec bcrypt) et nom |
| **Connexion** | Authentification par login/mot de passe, token JWT stocké dans un cookie |
| **Mettre en vente** | Ajouter un objet avec description et prix |
| **Retirer de la vente** | Supprimer un de ses propres objets de la vente |
| **Acheter** | Acheter un objet d'un autre utilisateur (débite l'acheteur, crédite le vendeur) |
| **Déconnexion** | Supprime le cookie JWT |

### Authentification

L'application utilise l'authentification **JWT (JSON Web Token)** :
- Le mot de passe est hashé avec **bcrypt** avant stockage
- Un token JWT est généré à la connexion et stocké dans un cookie **httpOnly**
- L'ID de l'utilisateur est également stocké dans un cookie accessible
- Chaque requête protégée passe par un middleware qui vérifie le token

### Notes techniques

- L'application fonctionne en **page unique** (SPA) : après la connexion, toutes les interactions se font via des requêtes **fetch** sans rechargement de page
- Le **dernier achat** est conservé uniquement en mémoire côté client (pas en base de données)
- Si deux utilisateurs sont connectés simultanément, les actions de l'un ne sont pas automatiquement visibles pour l'autre (il faut rafraîchir la page)
- Le serveur n'utilise pas HTTPS (simplification)

## Technologies utilisées

- **Express.js** — Serveur web et API REST
- **MongoDB** + **Mongoose** — Base de données NoSQL
- **bcrypt** — Hashage des mots de passe
- **jsonwebtoken** — Authentification JWT
- **cookie-parser** — Gestion des cookies
- **HTML/CSS/JS** vanilla — Interface client SPA

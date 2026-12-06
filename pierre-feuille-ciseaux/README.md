# Pierre Feuille Ciseaux -- Jeu multijoueur en temps reel

Projet realise dans le cadre du TP JavaScript Full Stack (Universite Lille, FST, Departement Informatique).

# AUTEUR

Harriga Aymane

## Description

Jeu **Pierre-Feuille-Ciseaux** jouable a deux joueurs en temps reel via Socket.io.
Le jeu se deroule en **5 manches**. Chaque manche gagnee rapporte 1 point. Les scores sont affiches en temps reel. A la fin des 5 manches, le vainqueur est annonce. En cas d'egalite (par exemple 2-2 avec 1 egalite), une **mort subite** se declenche : la prochaine manche gagnee decide du vainqueur.

Un mode **Joueur vs IA** est egalement disponible sur la route `/pfcia`. L'IA effectue un choix aleatoire a chaque manche.

---

## Prerequis

- **Node.js** (version 16 ou superieure recommandee)
- **npm** (installe avec Node.js)

---

## Structure du projet

```
pfc/
  README.md                       <-- ce fichier
  server/
    server.js                     Serveur HTTP natif + Socket.io
    controllers/
      socketController.js         Logique du jeu (2 joueurs, 5 manches, scores)
      aiController.js             Logique du mode IA (joueur virtuel)
    package.json
    public/                       Genere automatiquement par Webpack (ne pas modifier)
  client/
    webpack.config.js             Configuration Webpack
    package.json
    src/
      js/
        index.js                  Point d'entree du bundle (page /pfc)
        indexAi.js                Point d'entree du bundle (page /pfcia)
        game.js                   Logique socket du jeu 2 joueurs
        gameAi.js                 Logique socket du jeu vs IA
        dom.js                    Manipulation du DOM
        messages.js               Constantes des messages
      html/
        index.html                Page d'accueil
        about.html                Page a propos
        pfc.html                  Page du jeu (2 joueurs)
        pfcia.html                Page du jeu vs IA
      css/
        style.css                 Feuille de style
      images/
        pierre.png
        feuille.png
        ciseaux.png
```

---

## Installation

### 1. Installer les dependances du client

```bash
cd client
npm install
```

### 2. Construire le client avec Webpack

```bash
npx webpack --mode development
```

Cette commande genere les fichiers dans `pfc/server/public/` :
- Les fichiers HTML (index.html, about.html, pfc.html, pfcia.html)
- Le bundle JavaScript (bundle.js, bundleAi.js)
- La feuille de style (style.css)
- Les images (images/)

Pour un mode **watch** (recompilation automatique a chaque modification) :

```bash
npx webpack --watch --mode development
```

### 3. Installer les dependances du serveur

```bash
cd ../server
npm install
```

### 4. Lancer le serveur

```bash
node server.js
```

Le serveur demarre et affiche :

```
Serveur PFC demarre sur http://localhost:3000
  - Accueil :  http://localhost:3000/
  - A propos : http://localhost:3000/about
  - Jouer :    http://localhost:3000/pfc
  - Jouer vs IA : http://localhost:3000/pfcia
```

---

## Jouer (mode 2 joueurs)

1. Ouvrir **deux navigateurs** (ou deux onglets) sur :

   ```
   http://localhost:3000/pfc
   ```

2. Le premier joueur voit le message "En attente d'un second joueur...".
3. Des que le second joueur se connecte, la partie commence.
4. Chaque joueur clique sur **Pierre**, **Feuille** ou **Ciseaux**.
5. Une fois les deux choix effectues, le resultat de la manche s'affiche et les scores se mettent a jour.
6. La manche suivante demarre automatiquement.
7. Apres 5 manches, le vainqueur est annonce.
   - En cas d'**egalite**, une **mort subite** se declenche : la prochaine manche gagnee designe le vainqueur.
8. Le bouton **"Nouvelle partie"** permet de recommencer une serie de 5 manches.

### Rejet des connexions supplementaires

Si un troisieme joueur tente de se connecter, il recoit le message "La partie est complete" et sa connexion est refusee.

### Deconnexion

Si un joueur se deconnecte en cours de partie, l'autre joueur est prevenu et revient en mode attente. Les scores sont reinitialises.

---

## Jouer contre l'IA (mode solo)

1. Ouvrir un navigateur sur :

   ```
   http://localhost:3000/pfcia
   ```

2. L'IA est automatiquement presente comme adversaire virtuel.
3. Choisissez votre coup : l'IA joue instantanement un choix aleatoire.
4. Le jeu se deroule en 5 manches avec les memes regles que le mode 2 joueurs.
5. Mort subite en cas d'egalite a la fin des 5 manches.

---

## Jouer en reseau (depuis plusieurs postes)

1. Lancer le serveur sur un poste (le "serveur").

2. Recuperer l'adresse IP du serveur :
   - **Linux** : `ip a` ou `hostname -I`
   - **Windows** : `ipconfig`
   - **macOS** : `ifconfig | grep inet`

3. Sur le second poste (le "client"), ouvrir un navigateur et aller sur :

   ```
   http://<IP_DU_SERVEUR>:3000/pfc
   ```

   (Remplacer `<IP_DU_SERVEUR>` par l'adresse IP obtenue a l'etape 2.)

4. Les deux postes doivent etre sur le **meme reseau local** (meme WiFi ou meme reseau filaire).

---

## Routes disponibles

| Route    | Description                                |
|----------|--------------------------------------------|
| `/`      | Page d'accueil avec liens de navigation    |
| `/about` | Page a propos (regles, technologies)       |
| `/pfc`   | Jeu Pierre-Feuille-Ciseaux (2 joueurs)    |
| `/pfcia` | Jeu Pierre-Feuille-Ciseaux contre l'IA    |

---

## Technologies utilisees

- **Node.js** -- serveur HTTP natif (module `http`)
- **Socket.io** -- communication temps reel (WebSockets)
- **Webpack** -- bundling et gestion du code client
- **HTML / CSS / JavaScript** -- interface utilisateur

# Ateliers web JavaScript

Six applications indépendantes explorent le routage HTTP, les échanges temps réel et la persistance MongoDB. Ouvrir un terminal dans le dossier de l’atelier choisi. Node.js 20.19 ou ultérieur convient aux contraintes des manifests. Les ateliers utilisent parfois le même port et se lancent séparément.

| Atelier | Démarrage | Premier essai |
| --- | --- | --- |
| [Serveur HTTP](serveur-http/README.md) | `npm start` | `http://localhost:8080/first` |
| [Routage Express](express-routage/README.md) | `npm ci`, puis `npm start` | `http://localhost:3000/first` |
| [Graphique temps réel](graphique-temps-reel/README.md) | `npm ci`, puis `npm start` | `http://localhost:8080/public/chartio.html` |
| [Tâches MongoDB](taches-mongodb/README.md) | Démarrer MongoDB, puis `npm ci` et `npm start` | `http://localhost:3000/todo.html` |
| [Pierre-feuille-ciseaux](pierre-feuille-ciseaux/README.md) | Construire le client Webpack et lancer le serveur | `http://localhost:3000/pfc` |
| [Marché d’occasion](marche-occasion/README.md) | Démarrer MongoDB, configurer `JWT_SECRET`, puis lancer le serveur | `http://localhost:4000/` |

Les notices de tiers et les licences déclarées dans les manifests npm accompagnent les ateliers. Le graphique conserve les crédits du socle pédagogique et de Chart.js. L’origine des images d’exemple reste à vérifier pour une redistribution.

## Licence

La licence MIT couvre les contributions dont Aymane Harriga détient les droits. Les contributions des coauteurs, les supports de cours, les dépendances et les médias conservent leurs propres conditions. Avant redistribution, confirmer les droits des éléments tiers dont la licence reste indéterminée. [Texte de la licence MIT](LICENSE).

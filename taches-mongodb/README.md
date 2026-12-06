# Liste de tâches avec MongoDB

Démarrer une instance MongoDB locale. Depuis ce dossier, exécuter `npm ci` puis `npm start` et ouvrir `http://localhost:3000/todo.html`. Créer une tâche, actualiser la liste et supprimer la tâche pour vérifier l’aller-retour avec la base.

La connexion utilise `mongodb://127.0.0.1:27017/tasksBase` par défaut. `MONGO_URI` permet de choisir une autre base. Les routes `GET /task`, `POST /task` et `DELETE /task/:id` utilisent le modèle défini dans `models/task.js`. Le dossier `misc/` contient des exemples fictifs.

/* eslint-disable */
// Pas d'imports - Chart.js et socket.io sont charges via les balises script dans le HTML
// Les variables Chart et io sont globales (definies par les CDN)

const nbValues = 12;
const defaultValue = 1;
const MIN_VALUE = 0;
const MAX_VALUE = 10;

// Generation des labels A, B, C, ... L
const allLabels = new Array(nbValues).fill(defaultValue).map((_, i) => String.fromCharCode('A'.charCodeAt(0) + i));

const ctxt = document.getElementById('myChart').getContext('2d');

// L'objet Chart (variable globale depuis chart.js CDN)
const myChart = new Chart(ctxt, {
    type: 'bar',
    data: {
        labels: allLabels,
        datasets: [{
            label: `mes ${nbValues} dernieres donnees`,
            data: new Array(nbValues).fill(defaultValue),
            backgroundColor: 'rgba(128,255,128,0.5)',
            borderColor: 'rgba(0, 0, 0, 1)',
            borderWidth: 1
        }]
    },
    options: {
        scales: {
            y: {
                min: MIN_VALUE,
                max: MAX_VALUE
            }
        }
    }
});

// Variable pour suivre l'index du prochain label
let labelIndex = 0;

// ========================================
// Connexion socket.io (io est global depuis socket.io CDN)
// ========================================
const socket = io();

// Reception du message 'ping' du serveur
socket.on('ping', () => {
    console.log('Recu "ping" du serveur');
    // Reponse avec 'pong'
    socket.emit('pong');
});

// Reception d'une nouvelle donnee du serveur
socket.on('newData', (newValue) => {
    console.log('Nouvelle donnee recue:', newValue);
    
    // Mise a jour des donnees du graphique
    // On retire la derniere donnee (la plus ancienne, a droite)
    myChart.data.datasets[0].data.pop();
    // On ajoute la nouvelle donnee au debut (la plus recente, a gauche)
    myChart.data.datasets[0].data.unshift(newValue);
    
    // Mise a jour des labels de maniere cyclique
    myChart.data.labels.pop();
    // Calcul du nouveau label (cyclique de A a Z)
    const newLabel = String.fromCharCode('A'.charCodeAt(0) + (labelIndex % 26));
    myChart.data.labels.unshift(newLabel);
    labelIndex++;
    
    // Mise a jour de l'affichage du graphique
    myChart.update();
});

// Gestion de la connexion
socket.on('connect', () => {
    console.log('Connecte au serveur socket.io avec id:', socket.id);
});

// Gestion de la deconnexion
socket.on('disconnect', () => {
    console.log('Deconnecte du serveur');
});

/**
 * Contrôleur pour gérer les connexions socket.io
 */
export default class SocketController {
    
    // Map pour stocker les timers associés à chaque socket (pour éviter les fuites mémoire)
    #timers = new Map();
    
    constructor(io) {
        this.io = io;
        this.init();
    }
    
    init() {
        this.io.on('connection', (socket) => {
            console.log(`Client connecté: ${socket.id}`);
            
            // Envoi du message 'ping' au client qui vient de se connecter
            socket.emit('ping');
            
            // Réception du message 'pong' du client
            socket.on('pong', () => {
                console.log(`Reçu 'pong' du client: ${socket.id}`);
            });
            
            // ========================================
            // VERSION 1 : Même nombre pour tous les clients (broadcast)
            // Décommentez cette section et commentez la VERSION 2 pour l'activer
            /*
            // Envoi d'un nombre aléatoire toutes les 2 secondes à TOUS les clients
            const timer = setInterval(() => {
                const randomNumber = Math.floor(Math.random() * 7) + 2; // nombre entre 2 et 8
                console.log(`Envoi du nombre ${randomNumber} à TOUS les clients`);
                this.io.emit('newData', randomNumber); // io.emit envoie à tous les clients
            }, 2000);
            */
            
            
            // ========================================
            // VERSION 2 : Nombre différent pour chaque client (par défaut)
            // Envoi d'un nombre aléatoire toutes les 2 secondes au client spécifique
            const timer = setInterval(() => {
                const randomNumber = Math.floor(Math.random() * 7) + 2; // nombre entre 2 et 8
                console.log(`Envoi du nombre ${randomNumber} au client: ${socket.id}`);
                socket.emit('newData', randomNumber); // socket.emit envoie uniquement à ce client
            }, 2000);
            
            // Stockage du timer dans la Map pour pouvoir l'arrêter à la déconnexion
            this.#timers.set(socket.id, timer);
            
            // Gestion de la déconnexion du client
            socket.on('disconnect', () => {
                console.log(`Client déconnecté: ${socket.id}`);
                
                // Récupération et arrêt du timer associé à ce client
                const clientTimer = this.#timers.get(socket.id);
                if (clientTimer) {
                    clearInterval(clientTimer);
                    console.log(`Timer arrêté pour le client: ${socket.id}`);
                }
                
                // Suppression de l'entrée dans la Map
                this.#timers.delete(socket.id);
            });
        });
    }
}

import http from 'http';
import { Server } from 'socket.io';
import RequestController from './controllers/requestController.js';
import SocketController from './controllers/socketController.js';

const server = http.createServer(
	(request, response) => new RequestController(request, response).handleRequest()
);

// Mise en place du serveur socket.io
const io = new Server(server);

// Gestion des connexions socket
new SocketController(io);

server.listen(8080, () => {
    console.log('Serveur démarré sur http://localhost:8080');
});

/**
 * Point d'entree du bundle Webpack pour le mode 2 joueurs.
 * Initialise le jeu PFC lorsque le DOM est pret.
 */

import '../css/style.css';
import { initGame } from './game.js';

document.addEventListener('DOMContentLoaded', initGame);

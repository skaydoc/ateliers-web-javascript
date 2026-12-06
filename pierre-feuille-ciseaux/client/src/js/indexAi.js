/**
 * Point d'entree du bundle Webpack pour le mode Joueur vs IA.
 * Initialise le jeu PFC en mode IA lorsque le DOM est pret.
 */

import '../css/style.css';
import { initGameAi } from './gameAi.js';

document.addEventListener('DOMContentLoaded', initGameAi);

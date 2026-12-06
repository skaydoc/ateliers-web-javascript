/**
 * Module de logique du jeu PFC cote client (mode Joueur vs IA).
 * Gere la connexion Socket.io sur le namespace /pfcia et les echanges
 * de messages avec le serveur.
 * Supporte le jeu en 5 manches avec scores et mort subite.
 */

import { io } from 'socket.io-client';
import { MSG } from './messages.js';
import {
  setMessage,
  setButtonsEnabled,
  showReplayButton,
  showNextRoundButton,
  displayResult,
  resetRound,
  resetUI,
  updateScores,
  updateRoundInfo,
  showScoreboard,
  showGameOver,
  hideGameOver,
  getChoiceButtons,
  getReplayButton,
  getNextRoundButton,
} from './dom.js';

/**
 * Initialise le jeu en mode IA : connexion au namespace /pfcia,
 * abonnement aux messages et mise en place des handlers.
 */
export function initGameAi() {
  // Connexion au namespace IA
  var socket = io('/pfcia');

  // Etat initial : desactive
  setButtonsEnabled(false);
  showReplayButton(false);
  showNextRoundButton(false);
  showScoreboard(true);

  // =============================
  //  Reception des messages serveur
  // =============================

  // Partie prete (immediate en mode IA)
  socket.on(MSG.READY, function (data) {
    setMessage(data.message, 'success');
    setButtonsEnabled(true);
    showReplayButton(false);
    showNextRoundButton(false);
    resetUI();
    showScoreboard(true);
    updateScores(0, 0);
    updateRoundInfo(1, 5, false);
  });

  // Resultat d'une manche
  socket.on(MSG.RESULT, function (data) {
    var resultLabel =
      data.result === 'win'
        ? 'Vous avez gagne cette manche !'
        : data.result === 'lose'
          ? 'Vous avez perdu cette manche !'
          : 'Egalite !';
    setMessage(resultLabel, data.result === 'win' ? 'success' : data.result === 'lose' ? 'error' : 'waiting');
    setButtonsEnabled(false);
    displayResult(data);

    // Mettre a jour les scores
    if (data.scores) {
      updateScores(data.scores.player, data.scores.opponent);
    }

    // Si la partie n'est pas terminee, afficher le bouton manche suivante
    if (!data.gameOver) {
      showNextRoundButton(true);
    }
  });

  // Info sur la manche courante
  socket.on(MSG.ROUND_INFO, function (data) {
    updateRoundInfo(data.round, data.totalRounds, data.suddenDeath || false);
    showScoreboard(true);
  });

  // Fin de la partie
  socket.on(MSG.GAME_OVER, function (data) {
    var type;
    if (data.result === 'win') {
      type = 'winner';
    } else if (data.result === 'lose') {
      type = 'loser';
    } else {
      type = 'tied';
    }
    showGameOver(data.message, type);
    showReplayButton(true);
    showNextRoundButton(false);
    setButtonsEnabled(false);
  });

  // Mort subite
  socket.on(MSG.SUDDEN_DEATH, function (data) {
    setMessage(data.message, 'waiting');
    updateRoundInfo(0, 0, true);
  });

  // Nouvelle partie (reset)
  socket.on(MSG.RESET, function (data) {
    setMessage(data.message, 'success');
    setButtonsEnabled(true);
    resetUI();
    showScoreboard(true);
    updateScores(0, 0);
    updateRoundInfo(1, 5, false);
  });

  // Deconnexion du serveur
  socket.on('disconnect', function () {
    setMessage('Connexion perdue avec le serveur.', 'error');
    setButtonsEnabled(false);
    showReplayButton(false);
    showNextRoundButton(false);
  });

  // =============================
  //  Actions utilisateur
  // =============================

  // Clic sur un bouton de choix
  var choiceBtns = getChoiceButtons();
  choiceBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var choice = btn.dataset.choice;

      // Envoyer le choix au serveur
      socket.emit(MSG.PLAY, { choice: choice });

      // Marquer visuellement le bouton selectionne
      choiceBtns.forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');

      // Desactiver tous les boutons
      setButtonsEnabled(false);
    });
  });

  // Clic sur le bouton "Manche suivante"
  var nextRoundBtnEl = getNextRoundButton();
  nextRoundBtnEl.addEventListener('click', function () {
    socket.emit('next-round');
    resetRound();
    setButtonsEnabled(true);
    showNextRoundButton(false);
  });

  // Clic sur le bouton "Nouvelle partie"
  var replayBtnEl = getReplayButton();
  replayBtnEl.addEventListener('click', function () {
    socket.emit(MSG.REPLAY);
  });
}

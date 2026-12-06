/**
 * Module de manipulation du DOM pour le jeu PFC.
 * Regroupe toutes les fonctions qui modifient l'interface utilisateur.
 * Gere l'affichage des scores, des manches et des resultats.
 */

import { CHOICE_LABELS } from './messages.js';

// References aux elements du DOM
const messageEl = document.getElementById('message');
const choiceBtns = document.querySelectorAll('.choice-btn');
const resultArea = document.getElementById('result-area');
const yourChoiceImg = document.getElementById('your-choice-img');
const yourChoiceLabel = document.getElementById('your-choice-label');
const opponentChoiceImg = document.getElementById('opponent-choice-img');
const opponentChoiceLabel = document.getElementById('opponent-choice-label');
const resultMessage = document.getElementById('result-message');
const replayBtn = document.getElementById('replay-btn');
const nextRoundBtn = document.getElementById('next-round-btn');
const roundInfo = document.getElementById('round-info');
const roundNumber = document.getElementById('round-number');
const totalRounds = document.getElementById('total-rounds');
const scoreboard = document.getElementById('scoreboard');
const scorePlayer = document.getElementById('score-player');
const scoreOpponent = document.getElementById('score-opponent');
const gameOverEl = document.getElementById('game-over');

/**
 * Affiche un message dans la zone de message principale.
 * @param {string} text - Le texte a afficher
 * @param {'default'|'waiting'|'success'|'error'} type - Le type visuel du message
 */
export function setMessage(text, type = 'default') {
  messageEl.textContent = text;
  messageEl.className = 'message';
  if (type !== 'default') {
    messageEl.classList.add(type);
  }
}

/**
 * Active ou desactive les boutons de choix.
 * @param {boolean} enabled - true pour activer, false pour desactiver
 */
export function setButtonsEnabled(enabled) {
  choiceBtns.forEach((btn) => {
    btn.disabled = !enabled;
  });
}

/**
 * Affiche ou masque le bouton "Nouvelle partie".
 * @param {boolean} visible - true pour afficher, false pour masquer
 */
export function showReplayButton(visible) {
  if (visible) {
    replayBtn.classList.remove('hidden');
  } else {
    replayBtn.classList.add('hidden');
  }
}

/**
 * Affiche ou masque le bouton "Manche suivante".
 * @param {boolean} visible
 */
export function showNextRoundButton(visible) {
  if (visible) {
    nextRoundBtn.classList.remove('hidden');
  } else {
    nextRoundBtn.classList.add('hidden');
  }
}

/**
 * Affiche la zone de resultat avec les choix et le message de resultat.
 * @param {object} data - Les donnees du resultat
 * @param {string} data.yourChoice - Le choix du joueur
 * @param {string} data.opponentChoice - Le choix de l'adversaire
 * @param {'win'|'lose'|'draw'} data.result - Le resultat
 */
export function displayResult(data) {
  // Afficher la zone de resultat
  resultArea.classList.remove('hidden');

  // Images et labels des choix
  yourChoiceImg.src = 'images/' + data.yourChoice + '.png';
  yourChoiceImg.alt = CHOICE_LABELS[data.yourChoice];
  yourChoiceLabel.textContent = CHOICE_LABELS[data.yourChoice];

  opponentChoiceImg.src = 'images/' + data.opponentChoice + '.png';
  opponentChoiceImg.alt = CHOICE_LABELS[data.opponentChoice];
  opponentChoiceLabel.textContent = CHOICE_LABELS[data.opponentChoice];

  // Message de resultat
  resultMessage.className = 'result-message';
  if (data.result === 'win') {
    resultMessage.textContent = 'Vous avez gagne cette manche !';
    resultMessage.classList.add('win');
  } else if (data.result === 'lose') {
    resultMessage.textContent = 'Vous avez perdu cette manche !';
    resultMessage.classList.add('lose');
  } else {
    resultMessage.textContent = 'Egalite !';
    resultMessage.classList.add('draw');
  }
}

/**
 * Met a jour l'affichage des scores.
 * @param {number} playerScore - Score du joueur
 * @param {number} opponentScore - Score de l'adversaire
 */
export function updateScores(playerScore, opponentScore) {
  scorePlayer.textContent = playerScore;
  scoreOpponent.textContent = opponentScore;
}

/**
 * Met a jour le numero de manche affiche.
 * @param {number} round - Numero de la manche courante
 * @param {number} total - Nombre total de manches
 * @param {boolean} isSuddenDeath - Si c'est une mort subite
 */
export function updateRoundInfo(round, total, isSuddenDeath) {
  if (isSuddenDeath) {
    roundInfo.classList.remove('hidden');
    roundInfo.classList.add('sudden-death');
    roundInfo.innerHTML = '<strong>MORT SUBITE</strong> - La prochaine manche gagnee decide du vainqueur !';
  } else {
    roundInfo.classList.remove('hidden');
    roundInfo.classList.remove('sudden-death');
    roundNumber.textContent = round;
    totalRounds.textContent = total;
    roundInfo.innerHTML = 'Manche <strong>' + round + '</strong> / ' + total;
  }
}

/**
 * Affiche ou masque le tableau des scores.
 * @param {boolean} visible
 */
export function showScoreboard(visible) {
  if (visible) {
    scoreboard.classList.remove('hidden');
  } else {
    scoreboard.classList.add('hidden');
  }
}

/**
 * Affiche le message de fin de partie.
 * @param {string} text - Le message a afficher
 * @param {'winner'|'loser'|'tied'} type - Le type visuel
 */
export function showGameOver(text, type) {
  gameOverEl.textContent = text;
  gameOverEl.className = 'game-over-message';
  gameOverEl.classList.add(type);
  gameOverEl.classList.remove('hidden');
}

/**
 * Masque le message de fin de partie.
 */
export function hideGameOver() {
  gameOverEl.classList.add('hidden');
  gameOverEl.textContent = '';
  gameOverEl.className = 'game-over-message hidden';
}

/**
 * Reinitialise l'interface pour une nouvelle manche.
 */
export function resetRound() {
  // Masquer le resultat
  resultArea.classList.add('hidden');
  showNextRoundButton(false);

  // Retirer la selection des boutons
  choiceBtns.forEach((btn) => {
    btn.classList.remove('selected');
  });

  // Reinitialiser le message de resultat
  resultMessage.textContent = '';
  resultMessage.className = 'result-message';
}

/**
 * Reinitialise completement l'interface pour une nouvelle partie.
 */
export function resetUI() {
  resetRound();
  showReplayButton(false);
  hideGameOver();
  updateScores(0, 0);
  roundInfo.classList.add('hidden');
  roundInfo.classList.remove('sudden-death');
}

/**
 * Retourne la liste des boutons de choix (pour y attacher des listeners).
 * @returns {NodeListOf<HTMLButtonElement>}
 */
export function getChoiceButtons() {
  return choiceBtns;
}

/**
 * Retourne le bouton "Nouvelle partie".
 * @returns {HTMLButtonElement}
 */
export function getReplayButton() {
  return replayBtn;
}

/**
 * Retourne le bouton "Manche suivante".
 * @returns {HTMLButtonElement}
 */
export function getNextRoundButton() {
  return nextRoundBtn;
}

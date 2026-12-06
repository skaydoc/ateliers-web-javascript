/**
 * Constantes des messages echanges entre le serveur et le client.
 * Ce fichier est partage conceptuellement avec le serveur
 * (les memes chaines doivent etre utilisees des deux cotes).
 */

export const MSG = {
  WAITING: 'waiting',
  READY: 'ready',
  PLAY: 'play',
  PLAYED: 'played',
  RESULT: 'result',
  REPLAY: 'replay',
  RESET: 'reset',
  REJECTED: 'rejected',
  OPPONENT_LEFT: 'opponent-left',
  ROUND_INFO: 'round-info',
  GAME_OVER: 'game-over',
  SUDDEN_DEATH: 'sudden-death',
};

export const CHOICES = {
  PIERRE: 'pierre',
  FEUILLE: 'feuille',
  CISEAUX: 'ciseaux',
};

/**
 * Labels lisibles pour chaque choix.
 */
export const CHOICE_LABELS = {
  pierre: 'Pierre',
  feuille: 'Feuille',
  ciseaux: 'Ciseaux',
};

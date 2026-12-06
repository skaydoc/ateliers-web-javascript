/**
 * Controleur Socket.io pour le jeu Pierre-Feuille-Ciseaux contre l'IA.
 *
 * Gere les phases du jeu :
 *  - connexion d'un joueur unique
 *  - choix du joueur et reponse aleatoire de l'IA
 *  - systeme de 5 manches avec scores
 *  - mort subite en cas d'egalite
 *  - relance d'une nouvelle partie
 */

// Constantes des messages echanges
var MSG = {
  WAITING: 'waiting',
  READY: 'ready',
  PLAY: 'play',
  PLAYED: 'played',
  RESULT: 'result',
  REPLAY: 'replay',
  RESET: 'reset',
  ROUND_INFO: 'round-info',
  GAME_OVER: 'game-over',
  SUDDEN_DEATH: 'sudden-death',
};

// Coups possibles
var VALID_CHOICES = ['pierre', 'feuille', 'ciseaux'];

// Nombre total de manches
var TOTAL_ROUNDS = 5;

/**
 * Determine le resultat pour le joueur 1.
 * @param {string} c1 - choix du joueur 1
 * @param {string} c2 - choix du joueur 2
 * @returns {'win'|'lose'|'draw'}
 */
function computeResult(c1, c2) {
  if (c1 === c2) return 'draw';
  if (
    (c1 === 'pierre' && c2 === 'ciseaux') ||
    (c1 === 'feuille' && c2 === 'pierre') ||
    (c1 === 'ciseaux' && c2 === 'feuille')
  ) {
    return 'win';
  }
  return 'lose';
}

/**
 * Genere un choix aleatoire pour l'IA.
 * @returns {string}
 */
function getAiChoice() {
  var index = Math.floor(Math.random() * VALID_CHOICES.length);
  return VALID_CHOICES[index];
}

/**
 * Cree et installe le controleur de sockets IA sur le namespace /pfcia.
 * @param {import('socket.io').Server} io
 */
function createAiController(io) {
  var aiNamespace = io.of('/pfcia');

  aiNamespace.on('connection', function (socket) {
    console.log('[PFC-IA] Nouvelle connexion : ' + socket.id);

    // Etat du jeu pour ce joueur
    var scores = [0, 0]; // [joueur, IA]
    var currentRound = 1;
    var suddenDeath = false;
    var gameFinished = false;

    /**
     * Reinitialise l'etat du jeu.
     */
    function resetGameState() {
      scores = [0, 0];
      currentRound = 1;
      suddenDeath = false;
      gameFinished = false;
    }

    /**
     * Envoie les infos de manche au joueur.
     */
    function sendRoundInfo() {
      socket.emit(MSG.ROUND_INFO, {
        round: currentRound,
        totalRounds: TOTAL_ROUNDS,
        suddenDeath: suddenDeath,
      });
    }

    /**
     * Verifie si la partie est terminee.
     */
    function checkGameOver() {
      // En mort subite, le premier qui gagne une manche remporte la partie
      if (suddenDeath) {
        if (scores[0] > scores[1]) {
          return { finished: true, winner: 'player' };
        } else if (scores[1] > scores[0]) {
          return { finished: true, winner: 'ai' };
        }
        return { finished: false };
      }

      // Apres 5 manches
      if (currentRound > TOTAL_ROUNDS) {
        if (scores[0] > scores[1]) {
          return { finished: true, winner: 'player' };
        } else if (scores[1] > scores[0]) {
          return { finished: true, winner: 'ai' };
        }
        return { finished: false, triggerSuddenDeath: true };
      }

      return { finished: false };
    }

    // Le joueur est immediatement pret (pas d'attente d'adversaire)
    socket.emit(MSG.READY, {
      player: 1,
      message: 'Vous affrontez l\'IA ! Choisissez votre coup.',
    });
    sendRoundInfo();

    // Reception du choix du joueur
    socket.on(MSG.PLAY, function (data) {
      // Ne pas accepter de choix si la partie est terminee
      if (gameFinished) return;

      // Validation du choix
      if (!data || VALID_CHOICES.indexOf(data.choice) === -1) {
        return;
      }

      var playerChoice = data.choice;
      var aiChoice = getAiChoice();

      console.log('[PFC-IA] Joueur a choisi : ' + playerChoice + ' | IA a choisi : ' + aiChoice);

      var result = computeResult(playerChoice, aiChoice);

      // Mettre a jour les scores
      if (result === 'win') {
        scores[0]++;
      } else if (result === 'lose') {
        scores[1]++;
      }

      // Incrementer la manche (sauf en mort subite)
      if (!suddenDeath) {
        currentRound++;
      }

      // Verifier si la partie est terminee
      var gameStatus = checkGameOver();

      // Envoyer le resultat au joueur
      socket.emit(MSG.RESULT, {
        yourChoice: playerChoice,
        opponentChoice: aiChoice,
        result: result,
        scores: { player: scores[0], opponent: scores[1] },
        round: currentRound,
        gameOver: gameStatus.finished,
      });

      if (gameStatus.finished) {
        gameFinished = true;

        if (gameStatus.winner === 'player') {
          socket.emit(MSG.GAME_OVER, {
            result: 'win',
            message: 'Felicitations ! Vous remportez la partie ' + scores[0] + ' a ' + scores[1] + ' !',
            finalScores: { player: scores[0], opponent: scores[1] },
          });
        } else {
          socket.emit(MSG.GAME_OVER, {
            result: 'lose',
            message: 'Dommage ! L\'IA remporte la partie ' + scores[1] + ' a ' + scores[0] + '.',
            finalScores: { player: scores[0], opponent: scores[1] },
          });
        }

        console.log('[PFC-IA] Partie terminee ! Score: ' + scores[0] + '-' + scores[1]);
      } else if (gameStatus.triggerSuddenDeath) {
        suddenDeath = true;
        console.log('[PFC-IA] Mort subite declenchee ! Score: ' + scores[0] + '-' + scores[1]);

        socket.emit(MSG.SUDDEN_DEATH, {
          message: 'Egalite ' + scores[0] + '-' + scores[1] + ' ! Mort subite : la prochaine manche gagnee decide du vainqueur !',
        });
      }
    });

    // Manche suivante
    socket.on('next-round', function () {
      if (gameFinished) return;
      sendRoundInfo();
    });

    // Demande de nouvelle partie
    socket.on(MSG.REPLAY, function () {
      console.log('[PFC-IA] Nouvelle partie demandee par ' + socket.id);
      resetGameState();
      socket.emit(MSG.RESET, {
        message: 'Nouvelle partie ! Choisissez votre coup.',
      });
      sendRoundInfo();
    });

    // Deconnexion
    socket.on('disconnect', function () {
      console.log('[PFC-IA] Deconnexion : ' + socket.id);
    });
  });
}

module.exports = { createAiController: createAiController };

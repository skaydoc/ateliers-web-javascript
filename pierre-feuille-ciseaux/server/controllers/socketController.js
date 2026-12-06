/**
 * Controleur Socket.io pour le jeu Pierre-Feuille-Ciseaux.
 *
 * Gere les phases du jeu :
 *  - connexion / deconnexion des joueurs (max 2)
 *  - attente du second joueur
 *  - choix des coups
 *  - resolution et envoi du resultat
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
  REJECTED: 'rejected',
  OPPONENT_LEFT: 'opponent-left',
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
 * Cree et installe le controleur de sockets sur l'instance io.
 * @param {import('socket.io').Server} io
 */
function createSocketController(io) {
  // Etat du jeu
  var players = [];   // tableau des sockets des joueurs (max 2)
  var choices = {};    // { 0: 'pierre', 1: 'feuille' } indexe par position du joueur
  var scores = [0, 0]; // scores des deux joueurs
  var currentRound = 1; // manche courante
  var suddenDeath = false; // mode mort subite
  var gameFinished = false; // partie terminee

  /**
   * Reinitialise l'etat du jeu pour une nouvelle partie.
   */
  function resetGameState() {
    choices = {};
    scores = [0, 0];
    currentRound = 1;
    suddenDeath = false;
    gameFinished = false;
  }

  /**
   * Envoie les infos de manche aux deux joueurs.
   */
  function sendRoundInfo() {
    players.forEach(function (p) {
      p.emit(MSG.ROUND_INFO, {
        round: currentRound,
        totalRounds: TOTAL_ROUNDS,
        suddenDeath: suddenDeath,
      });
    });
  }

  /**
   * Verifie si la partie est terminee apres la manche courante.
   * Retourne un objet indiquant si la partie est finie et qui a gagne.
   */
  function checkGameOver() {
    // En mort subite, le premier qui gagne une manche remporte la partie
    if (suddenDeath) {
      if (scores[0] > scores[1]) {
        return { finished: true, winner: 0 };
      } else if (scores[1] > scores[0]) {
        return { finished: true, winner: 1 };
      }
      // Egalite en mort subite = on continue
      return { finished: false };
    }

    // Apres 5 manches
    if (currentRound > TOTAL_ROUNDS) {
      if (scores[0] > scores[1]) {
        return { finished: true, winner: 0 };
      } else if (scores[1] > scores[0]) {
        return { finished: true, winner: 1 };
      }
      // Egalite apres 5 manches : passer en mort subite
      return { finished: false, triggerSuddenDeath: true };
    }

    return { finished: false };
  }

  io.on('connection', function (socket) {
    console.log('[PFC] Nouvelle connexion : ' + socket.id);

    // Rejet si deja 2 joueurs
    if (players.length >= 2) {
      console.log('[PFC] Connexion rejetee : ' + socket.id + ' (partie pleine)');
      socket.emit(MSG.REJECTED, {
        message: 'La partie est complete. Deux joueurs sont deja connectes.',
      });
      socket.disconnect(true);
      return;
    }

    // Ajout du joueur
    players.push(socket);
    var playerIndex = players.length - 1;
    console.log('[PFC] Joueur ' + (playerIndex + 1) + ' connecte : ' + socket.id);

    if (players.length === 1) {
      // Premier joueur : en attente
      socket.emit(MSG.WAITING, {
        message: 'En attente d\'un second joueur...',
      });
    } else if (players.length === 2) {
      // Deux joueurs : la partie peut commencer
      resetGameState();

      players[0].emit(MSG.READY, {
        player: 1,
        message: 'Un adversaire a rejoint la partie ! Choisissez votre coup.',
      });
      players[1].emit(MSG.READY, {
        player: 2,
        message: 'Vous avez rejoint la partie ! Choisissez votre coup.',
      });

      sendRoundInfo();
    }

    // Reception du choix d'un joueur
    socket.on(MSG.PLAY, function (data) {
      var idx = players.indexOf(socket);
      if (idx === -1) return;

      // Ne pas accepter de choix si la partie est terminee
      if (gameFinished) return;

      // Validation du choix
      if (!data || VALID_CHOICES.indexOf(data.choice) === -1) {
        return;
      }

      // Enregistrement du choix (ignore si deja joue)
      if (choices[idx] !== undefined) return;
      choices[idx] = data.choice;
      console.log('[PFC] Joueur ' + (idx + 1) + ' a choisi : ' + data.choice);

      // Si un seul joueur a joue, informer qu'on attend l'autre
      if (Object.keys(choices).length === 1) {
        socket.emit(MSG.PLAYED, {
          message: 'En attente du choix de l\'adversaire...',
        });
        return;
      }

      // Les deux joueurs ont joue : resolution
      if (Object.keys(choices).length === 2) {
        var resultForP1 = computeResult(choices[0], choices[1]);
        var resultForP2 = computeResult(choices[1], choices[0]);

        // Mettre a jour les scores
        if (resultForP1 === 'win') {
          scores[0]++;
        } else if (resultForP1 === 'lose') {
          scores[1]++;
        }
        // Egalite : pas de point

        // Incrementer la manche (sauf en mort subite, on reste en mort subite)
        if (!suddenDeath) {
          currentRound++;
        }

        // Verifier si la partie est terminee
        var gameStatus = checkGameOver();

        // Envoyer le resultat a chaque joueur
        players[0].emit(MSG.RESULT, {
          yourChoice: choices[0],
          opponentChoice: choices[1],
          result: resultForP1,
          scores: { player: scores[0], opponent: scores[1] },
          round: currentRound,
          gameOver: gameStatus.finished,
        });

        players[1].emit(MSG.RESULT, {
          yourChoice: choices[1],
          opponentChoice: choices[0],
          result: resultForP2,
          scores: { player: scores[1], opponent: scores[0] },
          round: currentRound,
          gameOver: gameStatus.finished,
        });

        console.log('[PFC] Manche terminee : J1(' + choices[0] + ') vs J2(' + choices[1] + ') -> J1 ' + resultForP1 + ' | Score: ' + scores[0] + '-' + scores[1]);

        // Reinitialiser les choix pour la manche suivante
        choices = {};

        if (gameStatus.finished) {
          // Partie terminee
          gameFinished = true;
          var winnerIdx = gameStatus.winner;
          var loserIdx = winnerIdx === 0 ? 1 : 0;

          players[winnerIdx].emit(MSG.GAME_OVER, {
            result: 'win',
            message: 'Felicitations ! Vous remportez la partie ' + scores[winnerIdx] + ' a ' + scores[loserIdx] + ' !',
            finalScores: { player: scores[winnerIdx], opponent: scores[loserIdx] },
          });

          players[loserIdx].emit(MSG.GAME_OVER, {
            result: 'lose',
            message: 'Dommage ! Vous perdez la partie ' + scores[loserIdx] + ' a ' + scores[winnerIdx] + '.',
            finalScores: { player: scores[loserIdx], opponent: scores[winnerIdx] },
          });

          console.log('[PFC] Partie terminee ! Joueur ' + (winnerIdx + 1) + ' gagne ' + scores[winnerIdx] + '-' + scores[loserIdx]);
        } else if (gameStatus.triggerSuddenDeath) {
          // Declenchement de la mort subite
          suddenDeath = true;
          console.log('[PFC] Mort subite declenchee ! Score: ' + scores[0] + '-' + scores[1]);

          players.forEach(function (p) {
            p.emit(MSG.SUDDEN_DEATH, {
              message: 'Egalite ' + scores[0] + '-' + scores[1] + ' ! Mort subite : la prochaine manche gagnee decide du vainqueur !',
            });
          });
        }
      }
    });

    // Manche suivante (reset des choix pour une nouvelle manche)
    socket.on('next-round', function () {
      if (gameFinished) return;
      // Envoyer l'info de la manche courante
      sendRoundInfo();
    });

    // Demande de nouvelle partie
    socket.on(MSG.REPLAY, function () {
      console.log('[PFC] Demande de nouvelle partie par ' + socket.id);
      resetGameState();
      players.forEach(function (p) {
        p.emit(MSG.RESET, {
          message: 'Nouvelle partie ! Choisissez votre coup.',
        });
      });
      sendRoundInfo();
    });

    // Deconnexion d'un joueur
    socket.on('disconnect', function () {
      console.log('[PFC] Deconnexion : ' + socket.id);
      var idx = players.indexOf(socket);
      if (idx !== -1) {
        players.splice(idx, 1);
        resetGameState();

        // Si un joueur reste, le prevenir
        if (players.length === 1) {
          players[0].emit(MSG.OPPONENT_LEFT, {
            message: 'Votre adversaire s\'est deconnecte. En attente d\'un nouveau joueur...',
          });
        }
      }
    });
  });
}

module.exports = { createSocketController: createSocketController };

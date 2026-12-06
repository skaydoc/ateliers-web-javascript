const User = require('../models/user.model');

/**
 * GET /user/me
 * Retourne les informations de l'utilisateur connecté.
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    return res.status(200).json(user);
  } catch (error) {
    console.error('Erreur getMe:', error);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

module.exports = { getMe };

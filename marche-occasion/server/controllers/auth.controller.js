const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { JWT_SECRET } = require('../middleware/auth.middleware');

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = '24h';

/**
 * POST /auth/signup
 * Crée un nouvel utilisateur avec login, password (crypté) et name.
 */
const signup = async (req, res) => {
  try {
    const { login, password, name } = req.body;

    if (!login || !password || !name) {
      return res.status(400).json({ error: 'Login, mot de passe et nom sont requis' });
    }

    // Vérifier si le login existe déjà
    const existingUser = await User.findOne({ login });
    if (existingUser) {
      return res.status(409).json({ error: 'Ce login est déjà utilisé' });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Créer l'utilisateur
    const user = await User.create({
      login,
      password: hashedPassword,
      name
    });

    // Générer le token JWT
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

    // Stocker le token dans un cookie
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24h
    });

    // Stocker l'id utilisateur dans un cookie lisible
    res.cookie('userId', user._id.toString(), {
      maxAge: 24 * 60 * 60 * 1000
    });

    return res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user: { id: user._id, login: user.login, name: user.name, money: user.money }
    });
  } catch (error) {
    console.error('Erreur signup:', error);
    return res.status(500).json({ error: 'Erreur serveur lors de l\'inscription' });
  }
};

/**
 * POST /auth/login
 * Authentifie un utilisateur existant.
 */
const login = async (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res.status(400).json({ error: 'Login et mot de passe sont requis' });
    }

    // Rechercher l'utilisateur
    const user = await User.findOne({ login });
    if (!user) {
      return res.status(401).json({ error: 'Login ou mot de passe incorrect' });
    }

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Login ou mot de passe incorrect' });
    }

    // Générer le token JWT
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

    // Stocker le token dans un cookie
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000
    });

    // Stocker l'id utilisateur dans un cookie lisible
    res.cookie('userId', user._id.toString(), {
      maxAge: 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      message: 'Connexion réussie',
      user: { id: user._id, login: user.login, name: user.name, money: user.money }
    });
  } catch (error) {
    console.error('Erreur login:', error);
    return res.status(500).json({ error: 'Erreur serveur lors de la connexion' });
  }
};

/**
 * POST /auth/logout
 * Supprime les cookies d'authentification.
 */
const logout = (req, res) => {
  res.clearCookie('token');
  res.clearCookie('userId');
  return res.status(200).json({ message: 'Déconnexion réussie' });
};

module.exports = { signup, login, logout };

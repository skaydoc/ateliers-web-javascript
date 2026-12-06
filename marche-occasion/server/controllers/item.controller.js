const Item = require('../models/item.model');
const User = require('../models/user.model');

/**
 * POST /item
 * Crée un objet en vente pour l'utilisateur courant.
 */
const create = async (req, res) => {
  try {
    const { description, price } = req.body;

    if (!description || price === undefined || price === null) {
      return res.status(400).json({ error: 'Description et prix sont requis' });
    }

    if (price <= 0) {
      return res.status(400).json({ error: 'Le prix doit être supérieur à 0' });
    }

    const item = await Item.create({
      description,
      price: Number(price),
      seller: req.userId
    });

    // Populer le vendeur pour la réponse
    const populatedItem = await Item.findById(item._id).populate('seller', 'name');

    return res.status(201).json(populatedItem);
  } catch (error) {
    console.error('Erreur create item:', error);
    return res.status(500).json({ error: 'Erreur serveur lors de la création de l\'objet' });
  }
};

/**
 * GET /item/mine
 * Retourne les objets en vente de l'utilisateur courant.
 */
const getMine = async (req, res) => {
  try {
    const items = await Item.find({ seller: req.userId }).populate('seller', 'name');
    return res.status(200).json(items);
  } catch (error) {
    console.error('Erreur getMine:', error);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

/**
 * GET /item/others
 * Retourne les objets en vente des autres utilisateurs.
 */
const getOthers = async (req, res) => {
  try {
    const items = await Item.find({ seller: { $ne: req.userId } }).populate('seller', 'name');
    return res.status(200).json(items);
  } catch (error) {
    console.error('Erreur getOthers:', error);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

/**
 * DELETE /item/:id
 * Retire un objet de la vente (seulement par son vendeur).
 */
const remove = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ error: 'Objet non trouvé' });
    }

    // Vérifier que l'utilisateur est bien le vendeur
    if (item.seller.toString() !== req.userId) {
      return res.status(403).json({ error: 'Vous ne pouvez retirer que vos propres objets' });
    }

    await Item.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'Objet retiré de la vente', item });
  } catch (error) {
    console.error('Erreur remove item:', error);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

/**
 * PUT /buy/:itemId
 * Achète un objet: débite l'acheteur, crédite le vendeur, supprime l'objet.
 */
const buy = async (req, res) => {
  try {
    const item = await Item.findById(req.params.itemId).populate('seller', 'name money');

    if (!item) {
      return res.status(404).json({ error: 'Objet non trouvé' });
    }

    // Vérifier que l'acheteur n'est pas le vendeur
    if (item.seller._id.toString() === req.userId) {
      return res.status(400).json({ error: 'Vous ne pouvez pas acheter votre propre objet' });
    }

    // Récupérer l'acheteur
    const buyer = await User.findById(req.userId);
    if (!buyer) {
      return res.status(404).json({ error: 'Acheteur non trouvé' });
    }

    // Vérifier que l'acheteur a assez d'argent
    if (buyer.money < item.price) {
      return res.status(400).json({ error: 'Fonds insuffisants' });
    }

    // Effectuer la transaction
    buyer.money -= item.price;
    await buyer.save();

    // Créditer le vendeur
    await User.findByIdAndUpdate(item.seller._id, {
      $inc: { money: item.price }
    });

    // Supprimer l'objet de la vente
    const purchasedItem = {
      description: item.description,
      price: item.price,
      sellerName: item.seller.name
    };

    await Item.findByIdAndDelete(item._id);

    return res.status(200).json({
      message: 'Achat effectué avec succès',
      purchasedItem,
      buyerMoney: buyer.money
    });
  } catch (error) {
    console.error('Erreur buy item:', error);
    return res.status(500).json({ error: 'Erreur serveur lors de l\'achat' });
  }
};

module.exports = { create, getMine, getOthers, remove, buy };

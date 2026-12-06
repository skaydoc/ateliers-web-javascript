// =============================================
// APP.JS — Logique SPA principale
// =============================================

// Dernier achat (stocké en mémoire, pas en base)
let lastPurchase = null;

// ---- Initialisation ----
document.addEventListener('DOMContentLoaded', () => {
  loadUserInfo();
  loadMyItems();
  loadOthersItems();
});

// =============================================
// UTILISATEUR
// =============================================

/**
 * Charge les informations de l'utilisateur connecté
 */
async function loadUserInfo() {
  try {
    const response = await fetch('/user/me');
    if (!response.ok) {
      // Si non authentifié, rediriger vers login
      if (response.status === 401) {
        window.location.href = '/';
        return;
      }
      throw new Error('Erreur serveur');
    }

    const user = await response.json();
    document.getElementById('user-name').textContent = user.name;
    document.getElementById('user-money').textContent = user.money.toFixed(2);
  } catch (error) {
    console.error('Erreur chargement utilisateur:', error);
  }
}

/**
 * Déconnexion
 */
async function handleLogout() {
  try {
    await fetch('/auth/logout', { method: 'POST' });
  } catch (e) {
    // Ignorer les erreurs
  }
  window.location.href = '/';
}

// =============================================
// MES OBJETS EN VENTE
// =============================================

/**
 * Charge la liste des objets en vente de l'utilisateur courant
 */
async function loadMyItems() {
  try {
    const response = await fetch('/item/mine');
    if (!response.ok) throw new Error('Erreur serveur');

    const items = await response.json();
    renderMyItems(items);
  } catch (error) {
    console.error('Erreur chargement mes objets:', error);
  }
}

/**
 * Affiche les objets de l'utilisateur dans le DOM
 */
function renderMyItems(items) {
  const container = document.getElementById('my-items-list');

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <p>Aucun objet en vente pour le moment</p>
      </div>
    `;
    return;
  }

  container.innerHTML = items.map(item => `
    <div class="item-card" id="item-${item._id}">
      <div class="item-icon">📦</div>
      <div class="item-details">
        <div class="item-description">${escapeHtml(item.description)}</div>
      </div>
      <span class="item-price">${item.price.toFixed(2)} €</span>
      <button class="btn btn-danger btn-sm" onclick="handleRemoveItem('${item._id}')">
        Retirer
      </button>
    </div>
  `).join('');
}

// =============================================
// OBJETS DES AUTRES UTILISATEURS
// =============================================

/**
 * Charge la liste des objets en vente des autres utilisateurs
 */
async function loadOthersItems() {
  try {
    const response = await fetch('/item/others');
    if (!response.ok) throw new Error('Erreur serveur');

    const items = await response.json();
    renderOthersItems(items);
  } catch (error) {
    console.error('Erreur chargement objets des autres:', error);
  }
}

/**
 * Affiche les objets des autres utilisateurs dans le DOM
 */
function renderOthersItems(items) {
  const container = document.getElementById('others-items-list');
  const userMoney = parseFloat(document.getElementById('user-money').textContent);

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🏪</div>
        <p>Aucun objet disponible à l'achat</p>
      </div>
    `;
    return;
  }

  container.innerHTML = items.map(item => {
    const canAfford = userMoney >= item.price;
    const sellerName = item.seller ? item.seller.name : 'Inconnu';

    return `
      <div class="item-card" id="item-${item._id}">
        <div class="item-icon">🛍️</div>
        <div class="item-details">
          <div class="item-description">${escapeHtml(item.description)}</div>
          <div class="item-seller">Vendu par ${escapeHtml(sellerName)}</div>
        </div>
        <span class="item-price">${item.price.toFixed(2)} €</span>
        <button
          class="btn btn-success btn-sm"
          onclick="handleBuyItem('${item._id}')"
          ${canAfford ? '' : 'disabled title="Fonds insuffisants"'}>
          ${canAfford ? 'Acheter' : 'Trop cher'}
        </button>
      </div>
    `;
  }).join('');
}

// =============================================
// ACTIONS
// =============================================

/**
 * Crée un nouvel objet en vente
 */
async function handleCreateItem(event) {
  event.preventDefault();

  const descriptionInput = document.getElementById('item-description');
  const priceInput = document.getElementById('item-price');
  const btn = document.getElementById('sell-btn');

  const description = descriptionInput.value.trim();
  const price = parseFloat(priceInput.value);

  if (!description || isNaN(price) || price <= 0) return;

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span>';

  try {
    const response = await fetch('/item', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description, price })
    });

    if (!response.ok) {
      const data = await response.json();
      alert(data.error || 'Erreur lors de la création');
      return;
    }

    // Réinitialiser le formulaire
    descriptionInput.value = '';
    priceInput.value = '';

    // Recharger la liste de mes objets
    await loadMyItems();
  } catch (error) {
    console.error('Erreur création objet:', error);
    alert('Erreur réseau');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Mettre en vente';
  }
}

/**
 * Retire un objet de la vente
 */
async function handleRemoveItem(itemId) {
  const card = document.getElementById(`item-${itemId}`);

  // Animation de suppression
  if (card) card.classList.add('removing');

  try {
    const response = await fetch(`/item/${itemId}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const data = await response.json();
      alert(data.error || 'Erreur lors du retrait');
      if (card) card.classList.remove('removing');
      return;
    }

    // Attendre la fin de l'animation puis recharger
    setTimeout(() => loadMyItems(), 300);
  } catch (error) {
    console.error('Erreur retrait objet:', error);
    alert('Erreur réseau');
    if (card) card.classList.remove('removing');
  }
}

/**
 * Achète un objet
 */
async function handleBuyItem(itemId) {
  const card = document.getElementById(`item-${itemId}`);
  const buyBtn = card?.querySelector('.btn-success');

  if (buyBtn) {
    buyBtn.disabled = true;
    buyBtn.innerHTML = '<span class="spinner"></span>';
  }

  try {
    const response = await fetch(`/buy/${itemId}`, {
      method: 'PUT'
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || 'Erreur lors de l\'achat');
      if (buyBtn) {
        buyBtn.disabled = false;
        buyBtn.textContent = 'Acheter';
      }
      return;
    }

    // Stocker le dernier achat (en mémoire seulement)
    lastPurchase = data.purchasedItem;
    showLastPurchase();

    // Mettre à jour l'argent de l'utilisateur
    document.getElementById('user-money').textContent = data.buyerMoney.toFixed(2);

    // Animation de suppression puis recharger les listes
    if (card) card.classList.add('removing');
    setTimeout(() => {
      loadOthersItems();
    }, 300);

  } catch (error) {
    console.error('Erreur achat:', error);
    alert('Erreur réseau');
    if (buyBtn) {
      buyBtn.disabled = false;
      buyBtn.textContent = 'Acheter';
    }
  }
}

// =============================================
// DERNIER ACHAT
// =============================================

/**
 * Affiche le dernier article acheté
 */
function showLastPurchase() {
  const section = document.getElementById('last-purchase-section');
  const info = document.getElementById('last-purchase-info');

  if (!lastPurchase) {
    section.classList.remove('visible');
    return;
  }

  info.textContent = `« ${lastPurchase.description} » acheté à ${lastPurchase.sellerName} pour ${lastPurchase.price.toFixed(2)} €`;
  section.classList.add('visible');
}

// =============================================
// UTILITAIRES
// =============================================

/**
 * Échappe les caractères HTML pour éviter les injections XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

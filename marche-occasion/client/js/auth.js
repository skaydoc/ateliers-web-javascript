// =============================================
// AUTH.JS — Gestion de l'authentification
// =============================================

/**
 * Switch between login and signup tabs
 */
function switchTab(tab) {
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const alert = document.getElementById('auth-alert');

  // Cacher l'alerte
  alert.style.display = 'none';

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
  } else {
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    tabLogin.classList.remove('active');
    tabSignup.classList.add('active');
  }
}

/**
 * Affiche un message d'alerte
 */
function showAlert(message, type = 'error') {
  const alert = document.getElementById('auth-alert');
  alert.textContent = message;
  alert.className = `alert alert-${type}`;
  alert.style.display = 'block';
}

/**
 * Gestion du formulaire de connexion
 */
async function handleLogin(event) {
  event.preventDefault();

  const login = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-btn');

  if (!login || !password) {
    showAlert('Veuillez remplir tous les champs');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Connexion...';

  try {
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, password })
    });

    const data = await response.json();

    if (!response.ok) {
      showAlert(data.error || 'Erreur de connexion');
      btn.disabled = false;
      btn.textContent = 'Se connecter';
      return;
    }

    // Redirection vers l'application
    window.location.href = '/app';
  } catch (error) {
    showAlert('Erreur réseau. Vérifiez votre connexion.');
    btn.disabled = false;
    btn.textContent = 'Se connecter';
  }
}

/**
 * Gestion du formulaire d'inscription
 */
async function handleSignup(event) {
  event.preventDefault();

  const name = document.getElementById('signup-name').value.trim();
  const login = document.getElementById('signup-username').value.trim();
  const password = document.getElementById('signup-password').value;
  const btn = document.getElementById('signup-btn');

  if (!name || !login || !password) {
    showAlert('Veuillez remplir tous les champs');
    return;
  }

  if (password.length < 3) {
    showAlert('Le mot de passe doit contenir au moins 3 caractères');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Création...';

  try {
    const response = await fetch('/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, password, name })
    });

    const data = await response.json();

    if (!response.ok) {
      showAlert(data.error || 'Erreur lors de l\'inscription');
      btn.disabled = false;
      btn.textContent = 'Créer mon compte';
      return;
    }

    // Redirection vers l'application
    window.location.href = '/app';
  } catch (error) {
    showAlert('Erreur réseau. Vérifiez votre connexion.');
    btn.disabled = false;
    btn.textContent = 'Créer mon compte';
  }
}

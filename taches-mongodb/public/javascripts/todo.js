const displayMessage = msg =>
  document.getElementById('content').textContent = msg;

// afficher la liste des tâches
const loadTasks = async () => {
  try {
    const response = await fetch('/task');
    const tasks = await response.json();

    const list = document.getElementById('list');
    list.innerHTML = '';

    tasks.forEach(task => {
      const div = document.createElement('div');

      div.innerHTML = `
        ${task.description} (urgence : ${task.urgence})
        <button data-id="${task._id}">supprimer</button>
      `;

      const button = div.querySelector('button');

      button.addEventListener('click', () => deleteTask(task._id));

      list.appendChild(div);
    });

  } catch (error) {
    displayMessage("Erreur lors du chargement des tâches");
  }
};

// supprimer une tâche
const deleteTask = async (id) => {
  try {
    const response = await fetch(`/task/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    displayMessage(`Tâche supprimée : ${result.description}`);
    loadTasks();

  } catch (error) {
    displayMessage("Erreur lors de la suppression");
  }
};

// créer une tâche
const createTask = async () => {
  const description = document.getElementById('desc').value;
  const urgence = document.getElementById('urgency').value;

  try {
    const response = await fetch('/task', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ description, urgence })
    });

    const result = await response.json();

    if (result._id) {
      displayMessage(`Tâche créée avec id : ${result._id}`);
      loadTasks();
    } else {
      displayMessage("Impossible de créer la tâche (description vide ou déjà utilisée)");
    }

  } catch (error) {
    displayMessage("Erreur lors de la création");
  }
};

const setup = () => {

  displayMessage('prêt');

  // charger les tâches au démarrage
  loadTasks();

  // bouton création
  document.getElementById('create')
    .addEventListener('click', createTask);
};

// go !
setup();
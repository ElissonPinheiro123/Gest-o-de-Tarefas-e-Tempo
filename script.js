const STORAGE_KEY = 'timeflow-tasks';

// ========================================
// DOM ELEMENTS
// ========================================

const form = document.getElementById('taskForm');
const taskNameInput = document.getElementById('taskName');
const taskTimeInput = document.getElementById('taskTime');
const taskPrioritySelect = document.getElementById('taskPriority');
const taskList = document.getElementById('taskList');
const totalTimeEl = document.getElementById('totalTime');
const taskCountEl = document.getElementById('taskCount');
const emptyMessage = document.getElementById('emptyMessage');
const clearBtn = document.getElementById('clearBtn');

let tasks = loadTasks();

// ========================================
// STORAGE FUNCTIONS
// ========================================

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.error('Erro ao carregar tarefas:', error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function formatTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}min`;
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ========================================
// UI UPDATE FUNCTIONS
// ========================================

function updateSummary() {
  const total = tasks.reduce((acc, task) => acc + task.time, 0);
  totalTimeEl.textContent = formatTime(total);
  taskCountEl.textContent = tasks.length;
}

function renderTasks() {
  taskList.innerHTML = '';

  if (tasks.length === 0) {
    emptyMessage.style.display = 'block';
    updateSummary();
    return;
  }

  emptyMessage.style.display = 'none';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = 'task-item';

    li.innerHTML = `
      <div class="task-info">
        <h3>
          ${escapeHTML(task.name)}
          <span class="priority ${task.priority}">${task.priority}</span>
        </h3>
        <p>${task.time} minuto${task.time !== 1 ? 's' : ''}</p>
      </div>
      <button class="btn-remove" data-index="${index}">Remover</button>
    `;

    taskList.appendChild(li);
  });

  updateSummary();
}

// ========================================
// EVENT LISTENERS
// ========================================

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = taskNameInput.value.trim();
  const time = parseInt(taskTimeInput.value, 10);
  const priority = taskPrioritySelect.value;

  if (!name || !time || time < 1 || !priority) return;

  tasks.push({ name, time, priority });
  saveTasks();
  renderTasks();

  form.reset();
  taskNameInput.focus();
});

taskList.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-remove');
  if (!btn) return;

  const index = parseInt(btn.dataset.index, 10);
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
});

clearBtn.addEventListener('click', () => {
  if (tasks.length === 0) return;
  if (!confirm('Deseja remover todas as tarefas?')) return;

  tasks = [];
  saveTasks();
  renderTasks();
});

// ========================================
// INITIALIZATION
// ========================================

renderTasks();

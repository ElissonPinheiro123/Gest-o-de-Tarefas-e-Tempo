const STORAGE_KEY = 'timeflow-tasks';

// DOM Elements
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

/**
 * Load tasks from localStorage
 * @returns {Array} Array of task objects
 */
function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.error('Erro ao carregar tarefas:', error);
    return [];
  }
}

/**
 * Save tasks to localStorage
 */
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Format minutes to "Xh Ymin" format
 * @param {number} minutes - Total minutes to format
 * @returns {string} Formatted time string
 */
function formatTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}min`;
}

/**
 * Update summary stats (total time and task count)
 */
function updateSummary() {
  const total = tasks.reduce((acc, task) => acc + task.time, 0);
  totalTimeEl.textContent = formatTime(total);
  taskCountEl.textContent = tasks.length;
}

/**
 * Escape HTML to prevent XSS attacks
 * @param {string} str - String to escape
 * @returns {string} Escaped HTML string
 */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Render all tasks in the task list
 */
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
      <button class="remove-btn" data-index="${index}" aria-label="Remover tarefa">Remover</button>
    `;

    taskList.appendChild(li);
  });

  updateSummary();
}

// Event: Add new task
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

// Event: Remove individual task
taskList.addEventListener('click', (e) => {
  const btn = e.target.closest('.remove-btn');
  if (!btn) return;

  const index = parseInt(btn.dataset.index, 10);
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
});

// Event: Clear all tasks
clearBtn.addEventListener('click', () => {
  if (tasks.length === 0) return;
  if (!confirm('Deseja remover todas as tarefas?')) return;

  tasks = [];
  saveTasks();
  renderTasks();
});

// Initial render on page load
renderTasks();

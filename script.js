const STORAGE_KEY = 'gestao-de-tempo-tarefas';

const form = document.getElementById('taskForm');
const taskNameInput = document.getElementById('taskName');
const taskTimeInput = document.getElementById('taskTime');
const taskPrioritySelect = document.getElementById('taskPriority');
const taskList = document.getElementById('taskList');
const totalTimeEl = document.getElementById('totalTime');
const taskCountEl = document.getElementById('taskCount');
const emptyMessage = document.getElementById('emptyMessage');
const clearBtn = document.getElementById('clearBtn');

let tasks = carregarTarefas();

function carregarTarefas() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function salvarTarefas() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatarTempo(minutos) {
  const h = Math.floor(minutos / 60);
  const min = minutos % 60;
  return `${h}h ${min}min`;
}

function atualizarResumo() {
  const total = tasks.reduce((acc, t) => acc + t.tempo, 0);
  totalTimeEl.textContent = formatarTempo(total);
  taskCountEl.textContent = tasks.length;
}

function renderizarTarefas() {
  taskList.innerHTML = '';

  if (tasks.length === 0) {
    emptyMessage.style.display = 'block';
    atualizarResumo();
    return;
  }

  emptyMessage.style.display = 'none';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = 'task-item';

    li.innerHTML = `
      <div class="task-info">
        <h3>
          ${escapeHTML(task.nome)}
          <span class="priority ${task.prioridade}">${task.prioridade}</span>
        </h3>
        <p>${task.tempo} minuto${task.tempo !== 1 ? 's' : ''}</p>
      </div>
      <button class="remove-btn" data-index="${index}" aria-label="Remover tarefa">Remover</button>
    `;

    taskList.appendChild(li);
  });

  atualizarResumo();
}

function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const nome = taskNameInput.value.trim();
  const tempo = parseInt(taskTimeInput.value, 10);
  const prioridade = taskPrioritySelect.value;

  if (!nome || !tempo || tempo < 1 || !prioridade) return;

  tasks.push({ nome, tempo, prioridade });
  salvarTarefas();
  renderizarTarefas();

  form.reset();
  taskNameInput.focus();
});

taskList.addEventListener('click', (e) => {
  const btn = e.target.closest('.remove-btn');
  if (!btn) return;

  const index = parseInt(btn.dataset.index, 10);
  tasks.splice(index, 1);
  salvarTarefas();
  renderizarTarefas();
});

clearBtn.addEventListener('click', () => {
  if (tasks.length === 0) return;
  if (!confirm('Deseja remover todas as tarefas?')) return;

  tasks = [];
  salvarTarefas();
  renderizarTarefas();
});

renderizarTarefas();

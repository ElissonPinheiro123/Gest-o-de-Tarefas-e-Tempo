const STORAGE_KEY = 'timeflow-tasks';
const CLIENTS_KEY = 'timeflow-clients';

// ========================================
// DOM ELEMENTS — TASKS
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

// ========================================
// DOM ELEMENTS — NAVIGATION
// ========================================

const tabs = document.querySelectorAll('.tab');
const viewTasks = document.getElementById('view-tasks');
const viewClients = document.getElementById('view-clients');

// ========================================
// DOM ELEMENTS — CLIENTS
// ========================================

const addClientBtn = document.getElementById('addClientBtn');
const clientTableBody = document.getElementById('clientTableBody');
const emptyClients = document.getElementById('emptyClients');
const clientModal = document.getElementById('clientModal');
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const modalCancel = document.getElementById('modalCancel');
const modalTitle = document.getElementById('modalTitle');
const clientForm = document.getElementById('clientForm');

const clientIdInput = document.getElementById('clientId');
const clientNameInput = document.getElementById('clientName');
const clientNicheInput = document.getElementById('clientNiche');
const clientWhatsappInput = document.getElementById('clientWhatsapp');
const clientDatabaseInput = document.getElementById('clientDatabase');
const clientCatalogUrlInput = document.getElementById('clientCatalogUrl');
const clientDashboardUrlInput = document.getElementById('clientDashboardUrl');
const clientCreatedAtInput = document.getElementById('clientCreatedAt');
const clientDueDayInput = document.getElementById('clientDueDay');
const clientSetupValueInput = document.getElementById('clientSetupValue');
const clientMonthlyInput = document.getElementById('clientMonthly');
const clientStatusSelect = document.getElementById('clientStatus');
const clientNotesInput = document.getElementById('clientNotes');

// ========================================
// STATE
// ========================================

let tasks = loadTasks();
let clients = loadClients();

// ========================================
// STORAGE FUNCTIONS
// ========================================

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadClients() {
  try {
    return JSON.parse(localStorage.getItem(CLIENTS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveClients() {
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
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

function formatCurrency(value) {
  if (!value && value !== 0) return '—';
  return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

// ========================================
// NAVIGATION
// ========================================

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((t) => t.classList.remove('tab--active'));
    tab.classList.add('tab--active');

    if (tab.dataset.view === 'tasks') {
      viewTasks.classList.remove('hidden');
      viewClients.classList.add('hidden');
    } else {
      viewTasks.classList.add('hidden');
      viewClients.classList.remove('hidden');
    }
  });
});

// ========================================
// TASKS — UI UPDATE FUNCTIONS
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
// TASKS — EVENT LISTENERS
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
// CLIENTS — SUMMARY
// ========================================

function updateClientSummary() {
  document.getElementById('totalClients').textContent = clients.length;
  document.getElementById('activeClients').textContent = clients.filter((c) => c.status === 'ativo').length;
  document.getElementById('pendingClients').textContent = clients.filter((c) => c.status === 'pendente').length;
  document.getElementById('cancelledClients').textContent = clients.filter((c) => c.status === 'cancelado').length;
}

// ========================================
// CLIENTS — RENDER TABLE
// ========================================

function renderClients() {
  clientTableBody.innerHTML = '';

  if (clients.length === 0) {
    emptyClients.style.display = 'block';
    document.getElementById('clientTable').style.display = 'none';
    updateClientSummary();
    return;
  }

  emptyClients.style.display = 'none';
  document.getElementById('clientTable').style.display = '';

  clients.forEach((client) => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td data-label="Cliente"><strong>${escapeHTML(client.name)}</strong></td>
      <td data-label="Nicho">${escapeHTML(client.niche)}</td>
      <td data-label="WhatsApp">${client.whatsapp ? escapeHTML(client.whatsapp) : '—'}</td>
      <td data-label="Mensalidade">${formatCurrency(client.monthly)}</td>
      <td data-label="Vencimento">${client.dueDay ? `Dia ${client.dueDay}` : '—'}</td>
      <td data-label="Status"><span class="status-badge status-${client.status}">${capitalize(client.status)}</span></td>
      <td data-label="Ações" class="actions-cell">
        <button class="btn-edit" data-id="${client.id}">Editar</button>
        <button class="btn-delete btn-remove" data-id="${client.id}">Excluir</button>
      </td>
    `;

    clientTableBody.appendChild(tr);
  });

  updateClientSummary();
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ========================================
// CLIENTS — MODAL
// ========================================

function openModal(client = null) {
  clientForm.reset();
  clientIdInput.value = '';

  if (client) {
    modalTitle.textContent = 'Editar Cliente';
    clientIdInput.value = client.id;
    clientNameInput.value = client.name || '';
    clientNicheInput.value = client.niche || '';
    clientWhatsappInput.value = client.whatsapp || '';
    clientDatabaseInput.value = client.database || '';
    clientCatalogUrlInput.value = client.catalogUrl || '';
    clientDashboardUrlInput.value = client.dashboardUrl || '';
    clientCreatedAtInput.value = client.createdAt || '';
    clientDueDayInput.value = client.dueDay || '';
    clientSetupValueInput.value = client.setupValue || '';
    clientMonthlyInput.value = client.monthly || '';
    clientStatusSelect.value = client.status || 'ativo';
    clientNotesInput.value = client.notes || '';
  } else {
    modalTitle.textContent = 'Novo Cliente';
    clientStatusSelect.value = 'ativo';
  }

  clientModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  clientNameInput.focus();
}

function closeModal() {
  clientModal.classList.add('hidden');
  document.body.style.overflow = '';
}

addClientBtn.addEventListener('click', () => openModal());
modalClose.addEventListener('click', closeModal);
modalCancel.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', closeModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ========================================
// CLIENTS — FORM SUBMIT
// ========================================

clientForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const id = clientIdInput.value ? Number(clientIdInput.value) : Date.now();

  const client = {
    id,
    name: clientNameInput.value.trim(),
    niche: clientNicheInput.value.trim(),
    whatsapp: clientWhatsappInput.value.trim(),
    database: clientDatabaseInput.value.trim(),
    catalogUrl: clientCatalogUrlInput.value.trim(),
    dashboardUrl: clientDashboardUrlInput.value.trim(),
    createdAt: clientCreatedAtInput.value,
    dueDay: clientDueDayInput.value ? parseInt(clientDueDayInput.value, 10) : null,
    setupValue: clientSetupValueInput.value !== '' ? parseFloat(clientSetupValueInput.value) : null,
    monthly: clientMonthlyInput.value !== '' ? parseFloat(clientMonthlyInput.value) : null,
    status: clientStatusSelect.value,
    notes: clientNotesInput.value.trim(),
  };

  const existingIndex = clients.findIndex((c) => c.id === id);
  if (existingIndex >= 0) {
    clients[existingIndex] = client;
  } else {
    clients.push(client);
  }

  saveClients();
  renderClients();
  closeModal();
});

// ========================================
// CLIENTS — TABLE ACTIONS
// ========================================

clientTableBody.addEventListener('click', (e) => {
  const editBtn = e.target.closest('.btn-edit');
  if (editBtn) {
    const client = clients.find((c) => c.id === Number(editBtn.dataset.id));
    if (client) openModal(client);
    return;
  }

  const deleteBtn = e.target.closest('.btn-delete');
  if (deleteBtn) {
    const id = Number(deleteBtn.dataset.id);
    const client = clients.find((c) => c.id === id);
    if (!client) return;
    if (!confirm(`Deseja excluir o cliente "${client.name}"?`)) return;
    clients = clients.filter((c) => c.id !== id);
    saveClients();
    renderClients();
  }
});

// ========================================
// INITIALIZATION
// ========================================

renderTasks();
renderClients();

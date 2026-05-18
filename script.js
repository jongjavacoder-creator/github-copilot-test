const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const tasksList = document.getElementById('tasks-list');
const taskCount = document.getElementById('task-count');
const completedCount = document.getElementById('completed-count');
const listStatus = document.getElementById('list-status');
const filterButtons = document.querySelectorAll('.filter-btn');
const themeToggle = document.getElementById('dark-mode-toggle');

let currentFilter = 'all';

let tasks = [];

function createTaskElement(task) {
  const listItem = document.createElement('li');
  listItem.className = 'task-item';
  if (task.completed) {
    listItem.classList.add('completed');
  }
  listItem.dataset.id = task.id;

  const label = document.createElement('label');
  label.htmlFor = `task-${task.id}`;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.id = `task-${task.id}`;
  checkbox.checked = task.completed;
  checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));

  const title = document.createElement('p');
  title.className = 'task-title';
  title.textContent = task.text;
  if (task.completed) {
    title.classList.add('completed');
  }

  label.append(checkbox, title);

  const actionContainer = document.createElement('div');
  actionContainer.className = 'task-actions';

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-button';
  deleteButton.textContent = 'Delete';
  deleteButton.addEventListener('click', () => removeTask(task.id));

  actionContainer.append(deleteButton);

  listItem.append(label, actionContainer);
  return listItem;
}

function updateSummary() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  taskCount.textContent = total;
  completedCount.textContent = completed;

  if (total === 0) {
    listStatus.textContent = 'No tasks yet. Add a task to get started.';
  } else if (completed === total) {
    listStatus.textContent = 'All tasks are complete. Great work!';
  } else {
    listStatus.textContent = `You have ${total - completed} task${total - completed === 1 ? '' : 's'} remaining.`;
  }
}

function saveTasks() {
  localStorage.setItem('taskManagerTasks', JSON.stringify(tasks));
}

function loadTasks() {
  const stored = localStorage.getItem('taskManagerTasks');
  if (!stored) return;
  try {
    tasks = JSON.parse(stored);
  } catch (error) {
    tasks = [];
  }
}

function renderTasks() {
  tasksList.innerHTML = '';
  if (tasks.length === 0) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'empty-state';
    emptyMessage.textContent = 'No tasks yet. Use the form above to add a new task.';
    tasksList.appendChild(emptyMessage);
    updateSummary();
    return;
  }
  const filtered = tasks.filter((task) => {
    if (currentFilter === 'all') return true;
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  if (filtered.length === 0) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'empty-state';
    if (currentFilter === 'all') {
      emptyMessage.textContent = 'No tasks yet. Use the form above to add a new task.';
    } else if (currentFilter === 'active') {
      emptyMessage.textContent = 'No active tasks. Add a new task or switch filters.';
    } else {
      emptyMessage.textContent = 'No completed tasks yet. Finish some tasks to see them here.';
    }
    tasksList.appendChild(emptyMessage);
    updateSummary();
    return;
  }

  const fragment = document.createDocumentFragment();
  filtered.forEach((task) => {
    fragment.appendChild(createTaskElement(task));
  });
  tasksList.appendChild(fragment);
  updateSummary();
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
  renderTasks();
}

function createTask(text) {
  const trimmedText = text.trim();
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text: trimmedText,
    completed: false,
  };
}

function addTask(event) {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (text.length === 0) {
    taskInput.value = '';
    taskInput.focus();
    return;
  }

  tasks.push(createTask(text));
  taskInput.value = '';
  taskInput.focus();
  saveTasks();
  renderTasks();
}

function removeTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function toggleTaskCompletion(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function init() {
  // initialize theme before loading tasks so UI colors are correct
  initTheme();
  loadTasks();
  renderTasks();
  taskForm.addEventListener('submit', addTask);
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });
}

function applyTheme(theme) {
  if (!themeToggle) return;
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    themeToggle.textContent = '☀️';
    themeToggle.setAttribute('aria-pressed', 'true');
  } else {
    document.documentElement.removeAttribute('data-theme');
    themeToggle.textContent = '🌙';
    themeToggle.setAttribute('aria-pressed', 'false');
  }
  localStorage.setItem('taskManagerTheme', theme);
}

function initTheme() {
  if (!themeToggle) return;
  const stored = localStorage.getItem('taskManagerTheme');
  const theme = stored === 'light' ? 'light' : 'dark';
  applyTheme(theme);
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
  });
}

init();

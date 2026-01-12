const todoForm = document.getElementById('todoForm');
const taskInput = document.getElementById('taskInput');
const categorySelect = document.getElementById('categorySelect');
const todoContainer = document.getElementById('todo');
const completedContainer = document.getElementById('completed');
const themeToggle = document.getElementById('themeToggle');

let todos = JSON.parse(localStorage.getItem('todos')) || [];

const categoryClasses = {
  personal: 'bg-primary-subtle text-primary-emphasis',
  work:     'bg-info-subtle text-info-emphasis',
  shopping: 'bg-warning-subtle text-warning-emphasis',
  health:   'bg-success-subtle text-success-emphasis',
  other:    'bg-secondary-subtle text-secondary-emphasis'
};

renderTodos();
updateTheme();

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addTodo();
});

themeToggle.addEventListener('click', toggleTheme);

[todoContainer, completedContainer].forEach(container => {
  container.addEventListener('dragover', dragOver);
  container.addEventListener('dragenter', dragEnter);
  container.addEventListener('dragleave', dragLeave);
  container.addEventListener('drop', drop);
});

function addTodo() {
  const text = taskInput.value.trim();
  if (!text) return;

  const newTodo = {
    id: Date.now(),
    text,
    category: categorySelect.value,
    completed: false
  };

  todos.unshift(newTodo);
  saveAndRender();

  taskInput.value = '';
  taskInput.focus();
}

function renderTodos() {
  todoContainer.innerHTML = '';
  completedContainer.innerHTML = '';

  const todoItems = todos.filter(t => !t.completed);
  const completedItems = todos.filter(t => t.completed);

  if (todoItems.length === 0) {
    todoContainer.innerHTML = '<div class="empty-list">No tasks yet...</div>';
  } else {
    todoItems.forEach(todo => {
      todoContainer.appendChild(createTodoElement(todo));
    });
  }

  if (completedItems.length === 0) {
    completedContainer.innerHTML = '<div class="empty-list">No completed tasks yet...</div>';
  } else {
    completedItems.forEach(todo => {
      completedContainer.appendChild(createTodoElement(todo));
    });
  }
}

function createTodoElement(todo) {
  const div = document.createElement('div');
  div.className = `todo-item d-flex justify-content-between align-items-center ${todo.completed ? 'completed' : ''}`;
  div.draggable = true;
  div.dataset.id = todo.id;

  div.innerHTML = `
    <div class="d-flex align-items-center gap-3 flex-grow-1">
      <input type="checkbox" class="form-check-input mt-0" ${todo.completed ? 'checked' : ''}>
      <span class="flex-grow-1">${todo.text}</span>
    </div>
    <span class="badge ${categoryClasses[todo.category]}">
      ${todo.category.charAt(0).toUpperCase() + todo.category.slice(1)}
    </span>
  `;

  div.querySelector('input[type="checkbox"]').addEventListener('change', () => {
    toggleComplete(todo.id);
  });

  div.addEventListener('dragstart', dragStart);
  div.addEventListener('dragend', dragEnd);

  return div;
}

function toggleComplete(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveAndRender();
  }
}

function dragStart(e) {
  e.dataTransfer.setData('text/plain', this.dataset.id);
  setTimeout(() => this.classList.add('d-none'), 0);
}

function dragEnd() {
  this.classList.remove('d-none');
}

function dragOver(e) {
  e.preventDefault();
}

function dragEnter(e) {
  e.preventDefault();
  this.classList.add('drag-over');
}

function dragLeave() {
  this.classList.remove('drag-over');
}

function drop(e) {
  e.preventDefault();
  this.classList.remove('drag-over');

  const id = Number(e.dataTransfer.getData('text/plain'));
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  todo.completed = this.dataset.status === 'completed';

  todos = todos.filter(t => t.id !== id);
  todos.unshift(todo);

  saveAndRender();
}

function saveAndRender() {
  localStorage.setItem('todos', JSON.stringify(todos));
  renderTodos();
}

function toggleTheme() {
  const html = document.documentElement;
  const current = html.getAttribute('data-bs-theme');
  const next = current === 'dark' ? 'light' : 'dark';

  html.setAttribute('data-bs-theme', next);
  themeToggle.textContent = next === 'dark' ? 'Light Mode' : 'Dark Mode';
  
  localStorage.setItem('theme', next);
}

function updateTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-bs-theme', savedTheme);
  themeToggle.textContent = savedTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
}
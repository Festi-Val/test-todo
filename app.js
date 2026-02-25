const STORAGE_KEY = 'todo-app-items';

let todos = [];
let currentFilter = 'all';

// --- Persistence ---

function loadTodos() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    todos = stored ? JSON.parse(stored) : [];
  } catch {
    todos = [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// --- State mutations ---

function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return false;
  todos.push({ id: Date.now(), text: trimmed, completed: false });
  saveTodos();
  return true;
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
  }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  saveTodos();
}

// --- Filtered view ---

function getFilteredTodos() {
  if (currentFilter === 'active') return todos.filter(t => !t.completed);
  if (currentFilter === 'completed') return todos.filter(t => t.completed);
  return todos;
}

// --- Rendering ---

function render() {
  const list = document.getElementById('todo-list');
  const footer = document.getElementById('footer');
  const remainingCount = document.getElementById('remaining-count');
  const filtered = getFilteredTodos();

  list.innerHTML = '';

  if (filtered.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.textContent = currentFilter === 'completed'
      ? '完了済みのタスクはありません'
      : currentFilter === 'active'
        ? '未完了のタスクはありません'
        : 'タスクを追加してみましょう';
    list.appendChild(li);
  } else {
    filtered.forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.completed ? ' completed' : '');
      li.dataset.id = todo.id;

      const checkbox = document.createElement('div');
      checkbox.className = 'todo-checkbox';
      checkbox.setAttribute('role', 'checkbox');
      checkbox.setAttribute('aria-checked', todo.completed);
      checkbox.setAttribute('tabindex', '0');
      checkbox.addEventListener('click', () => { toggleTodo(todo.id); render(); });
      checkbox.addEventListener('keydown', e => {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleTodo(todo.id); render(); }
      });

      const span = document.createElement('span');
      span.className = 'todo-text';
      span.textContent = todo.text;

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = '×';
      deleteBtn.setAttribute('aria-label', 'タスクを削除');
      deleteBtn.addEventListener('click', () => { deleteTodo(todo.id); render(); });

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(deleteBtn);
      list.appendChild(li);
    });
  }

  const activeCount = todos.filter(t => !t.completed).length;
  remainingCount.textContent = `残り ${activeCount} 件`;

  if (todos.length === 0) {
    footer.classList.add('hidden');
  } else {
    footer.classList.remove('hidden');
  }
}

// --- Event listeners ---

document.getElementById('add-btn').addEventListener('click', () => {
  const input = document.getElementById('todo-input');
  if (addTodo(input.value)) {
    input.value = '';
    render();
  }
  input.focus();
});

document.getElementById('todo-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const input = e.target;
    if (addTodo(input.value)) {
      input.value = '';
      render();
    }
  }
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

document.getElementById('clear-completed-btn').addEventListener('click', () => {
  clearCompleted();
  render();
});

// --- Init ---
loadTodos();
render();

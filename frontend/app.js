const API_URL = 'http://localhost:3000/api/todos';

let todos = [];
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterBtns = document.querySelectorAll('.filter-btn');

// Event Listeners
todoForm.addEventListener('submit', addTodo);
filterBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    filterBtns.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    currentFilter = e.target.dataset.filter;
    renderTodos();
  });
});

// Functions
async function fetchTodos() {
  try {
    const response = await fetch(API_URL);
    todos = await response.json();
    renderTodos();
  } catch (error) {
    console.error('Error fetching todos:', error);
  }
}

async function addTodo(e) {
  e.preventDefault();
  const title = todoInput.value.trim();
  
  if (!title) return;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    
    const newTodo = await response.json();
    todos.unshift(newTodo);
    todoInput.value = '';
    renderTodos();
  } catch (error) {
    console.error('Error adding todo:', error);
  }
}

async function toggleTodo(id, completed) {
  try {
    await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: completed ? 1 : 0 })
    });
    
    const todo = todos.find(t => t.id === id);
    if (todo) {
      todo.completed = completed ? 1 : 0;
      renderTodos();
    }
  } catch (error) {
    console.error('Error updating todo:', error);
  }
}

async function deleteTodo(id) {
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    todos = todos.filter(t => t.id !== id);
    renderTodos();
  } catch (error) {
    console.error('Error deleting todo:', error);
  }
}

function renderTodos() {
  todoList.innerHTML = '';
  
  const filteredTodos = todos.filter(todo => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  filteredTodos.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    
    li.innerHTML = `
      <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
      <span class="todo-text">${todo.title}</span>
      <button class="delete-btn">Delete</button>
    `;
    
    // Add event listeners to checkbox and delete button
    const checkbox = li.querySelector('.todo-checkbox');
    const deleteBtn = li.querySelector('.delete-btn');
    
    checkbox.addEventListener('change', () => {
      toggleTodo(todo.id, checkbox.checked);
    });
    
    deleteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      deleteTodo(todo.id);
    });
    
    todoList.appendChild(li);
  });
}

// Initialize
fetchTodos();
// Array to store todos (loaded from localStorage if available)
let todos = JSON.parse(localStorage.getItem('todos')) || [];

// Function to save todos to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Function to render todos with filter
function renderTodos(filter = 'all') {
    const todoList = document.getElementById('todo-list');
    todoList.innerHTML = ''; // Clear the list

    let filteredTodos = todos;
    if (filter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    } else if (filter === 'pending') {
        filteredTodos = todos.filter(todo => !todo.completed);
    }

    // Update counter (add to header or somewhere, but since HTML doesn't have it, we'll add it dynamically)
    const header = document.querySelector('header h1');
    header.innerHTML = `Todo List Apps <span style="font-size: 0.8em; color: #a78bfa;">(${filteredTodos.length} items)</span>`;

    if (filteredTodos.length === 0) {
        todoList.innerHTML = '<li>No todos available</li>';
        return;
    }

    filteredTodos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = todo.completed ? 'completed' : '';
        li.style.transition = 'all 0.3s ease'; // Smooth animation

        // Checkbox for marking as completed
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = todo.completed;
        checkbox.addEventListener('change', () => {
            toggleComplete(index);
            showNotification('Todo updated!');
        });

        // Todo text (editable on click)
        const textSpan = document.createElement('span');
        textSpan.className = 'todo-text';
        textSpan.textContent = todo.text;
        textSpan.addEventListener('click', () => editTodo(index, textSpan));

        // Due date
        const dateSpan = document.createElement('span');
        dateSpan.className = 'todo-date';
        dateSpan.textContent = todo.date ? `Due: ${todo.date}` : '';

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => {
            deleteTodo(index);
            showNotification('Todo deleted!');
        });

        li.appendChild(checkbox);
        li.appendChild(textSpan);
        li.appendChild(dateSpan);
        li.appendChild(deleteBtn);
        todoList.appendChild(li);
    });
}

// Function to add a new todo (called by onclick in HTML)
function addTodo() {
    const input = document.getElementById('todo-input');
    const dateInput = document.getElementById('todo-date');
    const text = input.value.trim();
    const date = dateInput.value;

    if (text === '') {
        showNotification('Please enter a todo item!', 'error');
        return;
    }

    todos.push({ text, date, completed: false });
    saveTodos();
    input.value = '';
    dateInput.value = '';
    renderTodos();
    showNotification('Todo added!');
}

// Function to toggle complete status
function toggleComplete(index) {
    todos[index].completed = !todos[index].completed;
    saveTodos();
    renderTodos();
}

// Function to delete a todo
function deleteTodo(index) {
    todos.splice(index, 1);
    saveTodos();
    renderTodos();
}

// Function to edit a todo inline
function editTodo(index, textSpan) {
    const currentText = textSpan.textContent;
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentText;
    input.className = 'border rounded p-1';
    input.style.width = '100%';

    textSpan.replaceWith(input);
    input.focus();

    input.addEventListener('blur', () => {
        const newText = input.value.trim();
        if (newText) {
            todos[index].text = newText;
            saveTodos();
            renderTodos();
            showNotification('Todo edited!');
        } else {
            showNotification('Todo text cannot be empty!', 'error');
            renderTodos(); // Re-render to revert
        }
    });

    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') input.blur();
    });
}

// Function to clear all todos
function clearAllTodos() {
    if (confirm('Are you sure you want to clear all todos?')) {
        todos = [];
        saveTodos();
        renderTodos();
        showNotification('All todos cleared!');
    }
}

// Function to filter todos (add dropdown dynamically for coolness)
function setupFilter() {
    const filterBtn = document.querySelector('button.bg-blue-500');
    const dropdown = document.createElement('select');
    dropdown.innerHTML = `
        <option value="all">All</option>
        <option value="completed">Completed</option>
        <option value="pending">Pending</option>
    `;
    dropdown.className = 'border rounded p-2 bg-blue-500 text-white';
    dropdown.addEventListener('change', () => renderTodos(dropdown.value));

    filterBtn.replaceWith(dropdown); // Replace button with dropdown
}

// Function to show notifications (cool feedback)
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '10px 20px';
    notification.style.borderRadius = '8px';
    notification.style.color = 'white';
    notification.style.fontWeight = 'bold';
    notification.style.zIndex = '1000';
    notification.style.transition = 'opacity 0.5s';
    notification.style.backgroundColor = type === 'error' ? '#e53e3e' : '#48bb78';

    document.body.appendChild(notification);
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 500);
    }, 2000);
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    setupFilter(); // Replace filter button with dropdown
    renderTodos(); // Initial render

    // Attach clear all function to button
    document.querySelector('button.bg-red-500').addEventListener('click', clearAllTodos);
});
class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.currentFilter = {
            category: 'all',
            priority: 'all',
            status: 'all'
        };
        this.initializeElements();
        this.attachEventListeners();
        this.render();
    }

    initializeElements() {
        this.form = document.getElementById('todo-form');
        this.titleInput = document.getElementById('todo-title');
        this.categoryInput = document.getElementById('todo-category');
        this.priorityInput = document.getElementById('todo-priority');
        this.dueDateInput = document.getElementById('todo-due-date');
        this.tagsInput = document.getElementById('todo-tags');
        this.todoList = document.getElementById('todo-list');

        this.filterCategory = document.getElementById('filter-category');
        this.filterPriority = document.getElementById('filter-priority');
        this.filterStatus = document.getElementById('filter-status');

        this.statTotal = document.getElementById('stat-total');
        this.statActive = document.getElementById('stat-active');
        this.statCompleted = document.getElementById('stat-completed');
    }

    attachEventListeners() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        this.filterCategory.addEventListener('change', (e) => {
            this.currentFilter.category = e.target.value;
            this.render();
        });

        this.filterPriority.addEventListener('change', (e) => {
            this.currentFilter.priority = e.target.value;
            this.render();
        });

        this.filterStatus.addEventListener('change', (e) => {
            this.currentFilter.status = e.target.value;
            this.render();
        });
    }

    loadTodos() {
        const stored = localStorage.getItem('todos');
        return stored ? JSON.parse(stored) : [];
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    addTodo() {
        const title = this.titleInput.value.trim();
        if (!title) return;

        const tags = this.tagsInput.value
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag);

        const todo = {
            id: Date.now(),
            title: title,
            category: this.categoryInput.value,
            priority: this.priorityInput.value,
            dueDate: this.dueDateInput.value,
            tags: tags,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.render();
        this.form.reset();
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    deleteTodo(id) {
        if (confirm('このタスクを削除しますか？')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.render();
        }
    }

    getFilteredTodos() {
        return this.todos.filter(todo => {
            const categoryMatch = this.currentFilter.category === 'all' ||
                                 todo.category === this.currentFilter.category;

            const priorityMatch = this.currentFilter.priority === 'all' ||
                                 todo.priority === this.currentFilter.priority;

            const statusMatch = this.currentFilter.status === 'all' ||
                               (this.currentFilter.status === 'completed' && todo.completed) ||
                               (this.currentFilter.status === 'active' && !todo.completed);

            return categoryMatch && priorityMatch && statusMatch;
        });
    }

    getCategoryLabel(category) {
        const labels = {
            'work': '仕事',
            'personal': '個人',
            'shopping': '買い物',
            'other': 'その他'
        };
        return labels[category] || 'カテゴリなし';
    }

    getPriorityLabel(priority) {
        const labels = {
            'high': '高',
            'medium': '中',
            'low': '低'
        };
        return labels[priority] || '中';
    }

    isOverdue(dueDate) {
        if (!dueDate) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        return due < today;
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
    }

    createTodoElement(todo) {
        const div = document.createElement('div');
        div.className = `todo-item ${todo.completed ? 'completed' : ''}`;

        const tagsHTML = todo.tags.length > 0
            ? `<div class="tags-container">
                ${todo.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
               </div>`
            : '';

        const dueDateHTML = todo.dueDate
            ? `<span class="due-date ${this.isOverdue(todo.dueDate) && !todo.completed ? 'overdue' : ''}">
                期限: ${this.formatDate(todo.dueDate)}
               </span>`
            : '';

        const categoryHTML = todo.category
            ? `<span class="meta-badge category-badge">${this.getCategoryLabel(todo.category)}</span>`
            : '';

        div.innerHTML = `
            <div class="todo-header">
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}
                       onchange="app.toggleTodo(${todo.id})">
                <div class="todo-title">${todo.title}</div>
            </div>
            <div class="todo-meta">
                ${categoryHTML}
                <span class="priority-badge priority-${todo.priority}">
                    優先度: ${this.getPriorityLabel(todo.priority)}
                </span>
                ${dueDateHTML}
            </div>
            ${tagsHTML}
            <div class="todo-actions">
                <button class="btn-small btn-delete" onclick="app.deleteTodo(${todo.id})">削除</button>
            </div>
        `;

        return div;
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const active = total - completed;

        this.statTotal.textContent = total;
        this.statActive.textContent = active;
        this.statCompleted.textContent = completed;
    }

    render() {
        const filteredTodos = this.getFilteredTodos();
        this.todoList.innerHTML = '';

        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = `
                <div class="empty-state">
                    <p>タスクがありません</p>
                    <small>上のフォームから新しいタスクを追加してください</small>
                </div>
            `;
        } else {
            filteredTodos.forEach(todo => {
                this.todoList.appendChild(this.createTodoElement(todo));
            });
        }

        this.updateStats();
    }
}

let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
});

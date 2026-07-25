let myTasks = JSON.parse(localStorage.getItem('premium_todo_tasks')) || [];

const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const searchBox = document.getElementById('search-box');
const filterBox = document.getElementById('filter-box');
const taskList = document.getElementById('task-list');
const pendingCount = document.getElementById('pending-count');
const completedCount = document.getElementById('completed-count');


updateUI();

// Event Listeners for actions
addBtn.addEventListener('click', createNewTask);
taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') createNewTask(); });
searchBox.addEventListener('input', updateUI);
filterBox.addEventListener('change', updateUI);

// 1. ADD TASK (With Input Validation)
function createNewTask() {
    const taskText = taskInput.value.trim();
    
    // Validation: Input empty-ah iruntha alert kaatum
    if (taskText === "") {
        alert("⚠️ Please enter a valid task! Box cannot be left empty.");
        return;
    }

    // Task Object structure
    const taskObj = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    myTasks.push(taskObj);
    saveAndRefresh();
    taskInput.value = ""; // clear input field
}

// 2. TOGGLE STATUS (Completed / Pending)
function toggleTask(id) {
    myTasks = myTasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
    saveAndRefresh();
}

// 3. EDIT TASK (Inline prompt edit)
function editTask(id) {
    const targetTask = myTasks.find(task => task.id === id);
    const updatedText = prompt("✏️ Edit your task text:", targetTask.text);
    
    if (updatedText === null) return; // User cancel pannita safe exit
    if (updatedText.trim() === "") {
        alert("⚠️ Task description cannot be empty!");
        return;
    }

    targetTask.text = updatedText.trim();
    saveAndRefresh();
}

// 4. DELETE TASK
function deleteTask(id) {
    if (confirm("🗑️ Are you sure you want to delete this task?")) {
        myTasks = myTasks.filter(task => task.id !== id);
        saveAndRefresh();
    }
}

// Local Storage update tracking helper
function saveAndRefresh() {
    localStorage.setItem('premium_todo_tasks', JSON.stringify(myTasks));
    updateUI();
}

// 5. CORE RENDER UI (Handles live Search, Filters, and Status Counters)
function updateUI() {
    taskList.innerHTML = ""; // Clear old UI elements
    
    const searchWord = searchBox.value.toLowerCase();
    const activeFilter = filterBox.value;
    
    let pendingValue = 0;
    let completedValue = 0;

    myTasks.forEach(task => {
        // Counter calculations
        if (task.completed) completedValue++;
        else pendingValue++;

        // Search & Filter matching conditions
        const isMatchingSearch = task.text.toLowerCase().includes(searchWord);
        const isMatchingFilter = activeFilter === 'all' || 
                                 (activeFilter === 'completed' && task.completed) ||
                                 (activeFilter === 'pending' && !task.completed);

        if (isMatchingSearch && isMatchingFilter) {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'is-completed' : ''}`;
            
            li.innerHTML = `
                <span class="task-text">${escapeScript(task.text)}</span>
                <div class="action-buttons">
                    <button class="done-btn" onclick="toggleTask(${task.id})" title="Mark Status">✔</button>
                    <button class="edit-btn" onclick="editTask(${task.id})" title="Edit Task">✏️</button>
                    <button class="del-btn" onclick="deleteTask(${task.id})" title="Delete Task">🗑️</button>
                </div>
            `;
            taskList.appendChild(li);
        }
    });

    // Counters text update
    pendingCount.textContent = pendingValue;
    completedCount.textContent = completedValue;
}

// XSS Security injection safety pattern
function escapeScript(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
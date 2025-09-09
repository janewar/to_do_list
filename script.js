// DOM 元素
const taskForm = document.getElementById('addTaskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const activeCountElement = document.getElementById('activeCount');

// 任务数据
let tasks = [];
let currentFilter = 'all';

// 初始化应用
function initApp() {
    // 从本地存储加载任务
    loadTasks();
    // 渲染任务列表
    renderTasks();
    // 添加事件监听器
    addEventListeners();
}

// 从本地存储加载任务
function loadTasks() {
    const storedTasks = localStorage.getItem('toDoTasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
}

// 保存任务到本地存储
function saveTasks() {
    localStorage.setItem('toDoTasks', JSON.stringify(tasks));
}

// 添加事件监听器
function addEventListeners() {
    // 添加任务表单提交
    taskForm.addEventListener('submit', addTask);
    
    // 任务过滤按钮点击
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // 更新按钮样式
            filterBtns.forEach(b => {
                b.classList.remove('bg-primary', 'text-white');
                b.classList.add('bg-gray-200', 'hover:bg-gray-300');
            });
            btn.classList.remove('bg-gray-200', 'hover:bg-gray-300');
            btn.classList.add('bg-primary', 'text-white');
            
            // 设置当前过滤器并重新渲染
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
    
    // 清除已完成任务按钮点击
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
}

// 添加新任务
function addTask(e) {
    e.preventDefault();
    
    const taskText = taskInput.value.trim();
    if (taskText) {
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        
        // 清空输入框
        taskInput.value = '';
        taskInput.focus();
        
        // 添加动画效果
        const taskElement = taskList.querySelector(`[data-id="${newTask.id}"]`);
        if (taskElement) {
            taskElement.classList.add('opacity-0', 'translate-y-2');
            setTimeout(() => {
                taskElement.classList.remove('opacity-0', 'translate-y-2');
            }, 10);
        }
    }
}

// 切换任务完成状态
function toggleTaskStatus(taskId) {
    const task = tasks.find(task => task.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// 删除任务
function deleteTask(taskId) {
    const taskElement = taskList.querySelector(`[data-id="${taskId}"]`);
    if (taskElement) {
        // 添加删除动画
        taskElement.classList.add('opacity-0', 'translate-x-full');
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== taskId);
            saveTasks();
            renderTasks();
        }, 300);
    }
}

// 编辑任务
function editTask(taskId) {
    const task = tasks.find(task => task.id === taskId);
    const taskElement = taskList.querySelector(`[data-id="${taskId}"] .task-text`);
    
    if (task && taskElement) {
        const currentText = task.text;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'w-full px-3 py-2 border border-primary rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50';
        
        // 保存编辑后的任务
        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                task.text = newText;
                saveTasks();
                renderTasks();
            } else {
                // 如果新文本为空，则删除任务
                deleteTask(taskId);
            }
        };
        
        // 替换任务文本为输入框
        taskElement.innerHTML = '';
        taskElement.appendChild(input);
        input.focus();
        
        // 按Enter保存，按Esc取消
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveEdit();
            } else if (e.key === 'Escape') {
                renderTasks();
            }
        });
        
        // 失去焦点时保存
        input.addEventListener('blur', saveEdit);
    }
}

// 清除已完成任务
function clearCompletedTasks() {
    const completedTasks = tasks.filter(task => task.completed);
    
    if (completedTasks.length > 0) {
        // 添加删除动画
        completedTasks.forEach(task => {
            const taskElement = taskList.querySelector(`[data-id="${task.id}"]`);
            if (taskElement) {
                taskElement.classList.add('opacity-0', 'scale-95');
            }
        });
        
        setTimeout(() => {
            tasks = tasks.filter(task => !task.completed);
            saveTasks();
            renderTasks();
        }, 300);
    }
}

// 渲染任务列表
function renderTasks() {
    // 清空任务列表
    taskList.innerHTML = '';
    
    // 过滤任务
    let filteredTasks = [];
    switch (currentFilter) {
        case 'active':
            filteredTasks = tasks.filter(task => !task.completed);
            break;
        case 'completed':
            filteredTasks = tasks.filter(task => task.completed);
            break;
        default:
            filteredTasks = tasks;
    }
    
    // 计算活动任务数量
    const activeCount = tasks.filter(task => !task.completed).length;
    activeCountElement.textContent = activeCount;
    
    // 更新清除已完成任务按钮状态
    const hasCompletedTasks = tasks.some(task => task.completed);
    clearCompletedBtn.disabled = !hasCompletedTasks;
    
    // 渲染过滤后的任务
    if (filteredTasks.length > 0) {
        filteredTasks.forEach(task => {
            const taskItem = document.createElement('div');
            taskItem.className = `flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg shadow-sm task-item-transition hover:shadow-md hover:border-gray-300`;
            taskItem.dataset.id = task.id;
            
            taskItem.innerHTML = `
                <div class="flex items-center gap-3">
                    <button class="task-checkbox w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${task.completed ? 'border-secondary bg-secondary text-white' : 'border-gray-300 hover:border-primary'}">
                        ${task.completed ? '<i class="fa fa-check text-xs"></i>' : ''}
                    </button>
                    <div class="task-text flex-grow text-gray-800 ${task.completed ? 'line-through text-gray-400' : ''}">
                        ${task.text}
                    </div>
                </div>
                <div class="flex gap-1 opacity-0 hover:opacity-100 transition-opacity">
                    <button class="task-edit p-2 text-gray-500 hover:text-primary transition-colors">
                        <i class="fa fa-pencil"></i>
                    </button>
                    <button class="task-delete p-2 text-gray-500 hover:text-red-500 transition-colors">
                        <i class="fa fa-trash"></i>
                    </button>
                </div>
            `;
            
            // 添加事件监听器
            const checkbox = taskItem.querySelector('.task-checkbox');
            const deleteBtn = taskItem.querySelector('.task-delete');
            const editBtn = taskItem.querySelector('.task-edit');
            const taskText = taskItem.querySelector('.task-text');
            
            checkbox.addEventListener('click', () => toggleTaskStatus(task.id));
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            editBtn.addEventListener('click', () => editTask(task.id));
            taskText.addEventListener('dblclick', () => editTask(task.id));
            
            taskList.appendChild(taskItem);
        });
    } else {
        // 显示空状态
        const emptyState = document.createElement('div');
        emptyState.className = 'text-center text-neutral py-8';
        
        let emptyText = '暂无任务，添加一个新任务开始吧！';
        let iconClass = 'fa-list-ul';
        
        if (currentFilter === 'active') {
            emptyText = '所有任务都已完成！';
            iconClass = 'fa-check-circle';
        } else if (currentFilter === 'completed') {
            emptyText = '暂无已完成的任务';
            iconClass = 'fa-hourglass-half';
        }
        
        emptyState.innerHTML = `
            <i class="fa ${iconClass} text-4xl mb-3 block text-gray-300"></i>
            <p>${emptyText}</p>
        `;
        
        taskList.appendChild(emptyState);
    }
}

// 当文档加载完成后初始化应用
document.addEventListener('DOMContentLoaded', initApp);
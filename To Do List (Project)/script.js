 const taskInput = document.getElementById('taskInput');
        const addBtn = document.getElementById('addBtn');
        const todoList = document.getElementById('tdoLst');
        const emptyState = document.getElementById('noTaskYet');
        const statsElement = document.getElementById('overview');

        let tasks = [];

        function loadTasks() {
            const savedTasks = localStorage.getItem('tasks');
            if (savedTasks) {
                tasks = JSON.parse(savedTasks);
                renderTasks();
            }
        }

        function saveTasks() {
            localStorage.setItem('tasks', JSON.stringify(tasks));
        }

        function playDingSound() {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        }

        function addTask() {
            const taskText = taskInput.value.trim();
            
            if (taskText === '') {
                taskInput.focus();
                return;
            }

            const task = {
                id: Date.now(),
                text: taskText,
                done: false
            };

            tasks.push(task);
            saveTasks();
            renderTasks();
            taskInput.value = '';
            taskInput.focus();
        }

        function toggleTask(id) {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.done = !task.done;
                
                if (task.done) {
                    playDingSound();
                }
                
                saveTasks();
                renderTasks();
            }
        }

        function deleteTask(id) {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
        }

        function updateStats() {
            const total = tasks.length;
            const completed = tasks.filter(t => t.done).length;
            statsElement.textContent = `${total} task${total !== 1 ? 's' : ''} • ${completed} completed`;
        }

        function renderTasks() {
            tdoLst.innerHTML = '';

            if (tasks.length === 0) {
                noTaskYet.style.display = 'block';
            } else {
                noTaskYet.style.display = 'none';

                tasks.forEach(task => {
                    const li = document.createElement('li');
                    li.className = `todo-item ${task.done ? 'done' : ''}`;

                    li.innerHTML = `
                        <div class="checkbox ${task.done ? 'checked' : ''}" onclick="toggleTask(${task.id})">
                            ${task.done ? '✓' : ''}
                        </div>
                        <span class="task-text">${task.text}</span>
                        <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                    `;

                    tdoLst.appendChild(li);
                });
            }

            updateStats();
        }

        addBtn.addEventListener('click', addTask);

        taskInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addTask();
            }
        });

        window.toggleTask = toggleTask;
        window.deleteTask = deleteTask;

        loadTasks();
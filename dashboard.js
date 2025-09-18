// Data Management Functions
function exportData() {
    try {
        const dashboardData = {
            tasks: JSON.parse(localStorage.getItem('dashboardTasks') || '[]'),
            notes: localStorage.getItem('dashboardNotes') || '',
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        const dataStr = JSON.stringify(dashboardData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `td-dashboard-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        showNotification('Data exported successfully! 💾', 'success');
        addToActivityLog('💾', 'Exported dashboard data', 'now');
    } catch (error) {
        showNotification('Export failed: ' + error.message, 'error');
    }
}

function importData() {
    try {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.json';
        fileInput.style.display = 'none';

        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const importedData = JSON.parse(e.target.result);

                    // Validate data structure
                    if (!importedData.tasks || !importedData.hasOwnProperty('notes')) {
                        throw new Error('Invalid backup file format');
                    }

                    // Confirm import
                    if (confirm('This will replace all current data. Continue?')) {
                        // Import tasks
                        localStorage.setItem('dashboardTasks', JSON.stringify(importedData.tasks));

                        // Import notes
                        localStorage.setItem('dashboardNotes', importedData.notes);

                        // Reload interface
                        loadTasksFromStorage();
                        updateTaskStats();
                        document.getElementById('notesArea').value = importedData.notes;

                        showNotification('Data imported successfully! 📁', 'success');
                        addToActivityLog('📁', 'Imported dashboard data', 'now');

                        // Show import info
                        const importDate = new Date(importedData.exportDate).toLocaleDateString();
                        showNotification(`Restored backup from ${importDate}`, 'success');
                    }
                } catch (error) {
                    showNotification('Import failed: ' + error.message, 'error');
                }
            };
            reader.readAsText(file);
        });

        document.body.appendChild(fileInput);
        fileInput.click();
        document.body.removeChild(fileInput);
    } catch (error) {
        showNotification('Import failed: ' + error.message, 'error');
    }
}

function clearAllData() {
    if (confirm('⚠️ This will permanently delete ALL your dashboard data (tasks, notes, etc.). This cannot be undone!\n\nAre you absolutely sure?')) {
        if (confirm('Last chance! Really delete everything?')) {
            // Clear localStorage
            localStorage.removeItem('dashboardTasks');
            localStorage.removeItem('dashboardNotes');

            // Reset interface
            document.querySelector('.task-list').innerHTML = `
                <div class="task-item completed" onclick="toggleTask(this)">
                    <div class="task-checkbox checked"></div>
                    <div class="task-text">Deploy dashboard to Vercel</div>
                    <div class="task-priority priority-high">HIGH</div>
                </div>
                <div class="task-item" onclick="toggleTask(this)">
                    <div class="task-checkbox"></div>
                    <div class="task-text">Set up GitHub repository</div>
                    <div class="task-priority priority-high">HIGH</div>
                </div>
                <div class="task-item" onclick="toggleTask(this)">
                    <div class="task-checkbox"></div>
                    <div class="task-text">Test export/import functionality</div>
                    <div class="task-priority priority-medium">MED</div>
                </div>
                <div class="task-item" onclick="toggleTask(this)">
                    <div class="task-checkbox"></div>
                    <div class="task-text">Customize dashboard theme</div>
                    <div class="task-priority priority-low">LOW</div>
                </div>
            `;

            document.getElementById('notesArea').value = '';
            updateTaskStats();

            showNotification('All data cleared! 🗑️', 'success');
            addToActivityLog('🗑️', 'Cleared all dashboard data', 'now');
        }
    }
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// File Manager Functions
function openFile(element) {
    const fileName = element.querySelector('.file-name').textContent;
    const fileIcon = element.querySelector('.file-icon').textContent;

    // Simulate different file types
    if (fileIcon === '📄') {
        alert(`Opening document: ${fileName}\n\nContent preview:\n# Project Proposal\n\nThis document outlines the key objectives...`);
    } else if (fileIcon === '📊') {
        alert(`Opening spreadsheet: ${fileName}\n\nWould open in Excel/Google Sheets`);
    } else if (fileIcon === '🎨' || fileIcon === '💻') {
        alert(`Opening folder: ${fileName}\n\nContents:\n- file1.jpg\n- file2.png\n- README.md`);
    } else {
        alert(`Opening: ${fileName}`);
    }
}

function uploadFile() {
    // Create a file input for real file upload simulation
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.style.display = 'none';

    fileInput.addEventListener('change', function(e) {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            files.forEach(file => {
                addFileToList(file.name, file.size, 'now');
            });
            updateFileStats();
        }
    });

    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
}

function createFolder() {
    const folderName = prompt('Enter folder name:');
    if (folderName && folderName.trim()) {
        addFileToList(folderName.trim() + '/', '--', 'now');
        updateFileStats();
    }
}

function addFileToList(name, size, date) {
    const fileList = document.querySelector('.file-list');
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.onclick = () => openFile(fileItem);

    let icon = '📄';
    if (name.endsWith('/')) icon = '📁';
    else if (name.endsWith('.xlsx') || name.endsWith('.csv')) icon = '📊';
    else if (name.endsWith('.jpg') || name.endsWith('.png')) icon = '🖼️';
    else if (name.endsWith('.js') || name.endsWith('.py')) icon = '💻';

    const sizeStr = typeof size === 'number' ? formatFileSize(size) : size;

    fileItem.innerHTML = `
        <div class="file-icon">${icon}</div>
        <div class="file-name">${name}</div>
        <div class="file-size">${sizeStr}</div>
        <div class="file-date">${date}</div>
    `;

    fileList.appendChild(fileItem);
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function updateFileStats() {
    const fileCount = document.querySelectorAll('.file-item').length;
    const fileCountElement = document.getElementById('file-count');
    if (fileCountElement) {
        fileCountElement.textContent = fileCount;
    }
}

// Task Manager Functions
function toggleTask(element) {
    const checkbox = element.querySelector('.task-checkbox');
    const isChecked = checkbox.classList.contains('checked');

    if (isChecked) {
        checkbox.classList.remove('checked');
        element.classList.remove('completed');
    } else {
        checkbox.classList.add('checked');
        element.classList.add('completed');
    }

    updateTaskStats();
    saveTasksToStorage();
}

function addTask() {
    const taskText = prompt('Enter new task:');
    if (taskText && taskText.trim()) {
        const taskList = document.querySelector('.task-list');
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item';
        taskItem.onclick = () => toggleTask(taskItem);

        taskItem.innerHTML = `
            <div class="task-checkbox"></div>
            <div class="task-text">${taskText.trim()}</div>
            <div class="task-priority priority-medium">MED</div>
        `;

        taskList.appendChild(taskItem);
        updateTaskStats();
        saveTasksToStorage();
    }
}

function clearCompleted() {
    const completedTasks = document.querySelectorAll('.task-item.completed');
    if (completedTasks.length === 0) {
        alert('No completed tasks to clear.');
        return;
    }

    completedTasks.forEach(task => {
        task.style.animation = 'fadeOut 0.3s ease-out forwards';
        setTimeout(() => {
            task.remove();
            updateTaskStats();
            saveTasksToStorage();
        }, 300);
    });
}

function updateTaskStats() {
    const totalTasks = document.querySelectorAll('.task-item').length;
    const completedTasks = document.querySelectorAll('.task-item.completed').length;
    const statsElement = document.getElementById('tasks-done');
    if (statsElement) {
        statsElement.textContent = `${completedTasks}/${totalTasks}`;
    }
}

function saveTasksToStorage() {
    const tasks = [];
    document.querySelectorAll('.task-item').forEach(task => {
        const text = task.querySelector('.task-text').textContent;
        const completed = task.classList.contains('completed');
        const priority = task.querySelector('.task-priority').textContent;
        tasks.push({ text, completed, priority });
    });
    localStorage.setItem('dashboardTasks', JSON.stringify(tasks));
}

function loadTasksFromStorage() {
    const savedTasks = localStorage.getItem('dashboardTasks');
    if (savedTasks) {
        const tasks = JSON.parse(savedTasks);
        const taskList = document.querySelector('.task-list');

        // Clear existing tasks
        taskList.innerHTML = '';

        tasks.forEach(task => {
            const taskItem = document.createElement('div');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskItem.onclick = () => toggleTask(taskItem);

            taskItem.innerHTML = `
                <div class="task-checkbox ${task.completed ? 'checked' : ''}"></div>
                <div class="task-text">${task.text}</div>
                <div class="task-priority priority-${task.priority.toLowerCase()}">${task.priority}</div>
            `;

            taskList.appendChild(taskItem);
        });

        updateTaskStats();
    }
}

// Notes Functions
function saveNotes() {
    const notes = document.getElementById('notesArea').value;
    localStorage.setItem('dashboardNotes', notes);

    // Visual feedback
    const saveBtn = event.target;
    const originalText = saveBtn.textContent;
    saveBtn.textContent = 'Saved!';
    saveBtn.style.background = 'var(--success-green)';
    saveBtn.style.color = '#000';

    setTimeout(() => {
        saveBtn.textContent = originalText;
        saveBtn.style.background = '';
        saveBtn.style.color = '';
    }, 1500);

    // Add to activity log
    addToActivityLog('💾', 'Saved: Quick notes', 'now');
}

function clearNotes() {
    if (confirm('Clear all notes?')) {
        document.getElementById('notesArea').value = '';
        localStorage.removeItem('dashboardNotes');
        addToActivityLog('🗑️', 'Cleared: Quick notes', 'now');
    }
}

function addToActivityLog(icon, action, time) {
    const activityList = document.querySelector('.component-card:last-child .file-list');
    if (activityList) {
        const activityItem = document.createElement('div');
        activityItem.className = 'file-item';
        activityItem.innerHTML = `
            <div class="file-icon">${icon}</div>
            <div class="file-name">${action}</div>
            <div class="file-date">${time}</div>
        `;

        // Add to top of list
        activityList.insertBefore(activityItem, activityList.firstChild);

        // Keep only last 5 activities
        while (activityList.children.length > 5) {
            activityList.removeChild(activityList.lastChild);
        }
    }
}

// Calendar Functions
let currentDate = new Date();

function generateCalendar() {
    const calendar = document.getElementById('calendar');
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Clear calendar
    calendar.innerHTML = '';

    // Days of week headers
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    daysOfWeek.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day';
        dayHeader.textContent = day;
        dayHeader.style.fontWeight = '600';
        dayHeader.style.color = 'var(--primary-cyan)';
        calendar.appendChild(dayHeader);
    });

    // First day of month and number of days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    // Empty cells for days before first day of month
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day';
        calendar.appendChild(emptyDay);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;

        // Highlight today
        if (year === today.getFullYear() &&
            month === today.getMonth() &&
            day === today.getDate()) {
            dayElement.classList.add('today');
        }

        // Add some random events
        if (day % 7 === 0 || day % 11 === 0) {
            dayElement.classList.add('has-event');
        }

        calendar.appendChild(dayElement);
    }
}

function prevMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    generateCalendar();
}

function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    generateCalendar();
}

// System Monitor Functions
function updateSystemStats() {
    // Simulate changing system stats
    const cpuUsage = Math.floor(Math.random() * 40 + 15);
    const memoryUsage = Math.floor(Math.random() * 30 + 50);
    const diskUsage = Math.floor(Math.random() * 20 + 35);

    document.getElementById('cpu-usage').textContent = cpuUsage + '%';
    document.getElementById('memory-usage').textContent = memoryUsage + '%';
    document.getElementById('disk-usage').textContent = diskUsage + '%';

    // Update progress bars
    document.querySelector('#cpu-usage').parentNode.querySelector('.progress-fill').style.width = cpuUsage + '%';
    document.querySelector('#memory-usage').parentNode.querySelector('.progress-fill').style.width = memoryUsage + '%';
    document.querySelector('#disk-usage').parentNode.querySelector('.progress-fill').style.width = diskUsage + '%';

    // Update colors based on usage
    updateMonitorColor('cpu-usage', cpuUsage);
    updateMonitorColor('memory-usage', memoryUsage);
    updateMonitorColor('disk-usage', diskUsage);
}

function updateMonitorColor(elementId, value) {
    const element = document.getElementById(elementId);
    const progressBar = element.parentNode.querySelector('.progress-fill');

    element.className = 'monitor-value ';
    progressBar.className = 'progress-fill ';

    if (value < 50) {
        element.classList.add('good');
        progressBar.classList.add('good');
    } else if (value < 80) {
        element.classList.add('warning');
        progressBar.classList.add('warning');
    } else {
        element.classList.add('critical');
        progressBar.classList.add('critical');
    }
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Initialize calendar
    generateCalendar();

    // Load saved tasks
    loadTasksFromStorage();
    updateTaskStats();

    // Load saved notes
    const savedNotes = localStorage.getItem('dashboardNotes');
    if (savedNotes) {
        document.getElementById('notesArea').value = savedNotes;
    }

    // Load clients
    loadClients();

    // Update file count
    updateFileStats();

    // Update system stats every 5 seconds
    setInterval(updateSystemStats, 5000);
    updateSystemStats();

    // Auto-save notes every 30 seconds
    setInterval(() => {
        const notes = document.getElementById('notesArea').value;
        if (notes.trim()) {
            localStorage.setItem('dashboardNotes', notes);
        }
    }, 30000);

    // Update stats periodically
    setInterval(() => {
        // Simulate changing stats
        const projects = document.getElementById('projects');
        const storage = document.getElementById('storage-used');

        if (Math.random() > 0.9) { // 10% chance to update
            const currentProjects = parseInt(projects.textContent);
            projects.textContent = currentProjects + (Math.random() > 0.5 ? 1 : 0);

            const storageValues = ['2.1GB', '2.3GB', '2.4GB', '2.2GB'];
            storage.textContent = storageValues[Math.floor(Math.random() * storageValues.length)];
        }
    }, 10000);
});

// Client Management Functions
let clients = [];
let currentClient = null;

function loadClients() {
    const savedClients = localStorage.getItem('dashboardClients');
    if (savedClients) {
        clients = JSON.parse(savedClients);
    } else {
        // Initialize with sample clients
        clients = [
            {
                id: '1',
                name: 'Alex Rodriguez',
                company: 'TechStart Inc',
                email: 'alex@techstart.com',
                phone: '+1 (555) 123-4567',
                website: 'https://techstart.com',
                industry: 'Technology',
                notes: 'Prefers modern, minimalist designs. Monthly retainer client.',
                files: [
                    { name: 'logo-primary.png', type: 'image', size: '45KB', uploadDate: 'Dec 15' },
                    { name: 'brand-guidelines.pdf', type: 'document', size: '2.1MB', uploadDate: 'Dec 10' },
                    { name: 'assets/', type: 'folder', size: '--', uploadDate: 'Dec 8' }
                ],
                projects: [
                    { name: 'Website Redesign', status: 'active', deadline: '2024-01-15', description: 'Complete overhaul of company website' },
                    { name: 'Logo Design', status: 'completed', deadline: '2023-12-01', description: 'New logo and brand identity' }
                ],
                createdDate: '2023-11-15'
            },
            {
                id: '2',
                name: 'Sarah Chen',
                company: 'GreenLeaf Organics',
                email: 'sarah@greenleaf.com',
                phone: '+1 (555) 987-6543',
                website: 'https://greenleaf.com',
                industry: 'Food & Beverage',
                notes: 'Eco-friendly brand focus. Loves earth tones and natural imagery.',
                files: [
                    { name: 'product-photos/', type: 'folder', size: '--', uploadDate: 'Dec 12' },
                    { name: 'color-palette.png', type: 'image', size: '12KB', uploadDate: 'Dec 5' }
                ],
                projects: [
                    { name: 'E-commerce Site', status: 'pending', deadline: '2024-02-01', description: 'New online store for organic products' },
                    { name: 'Package Design', status: 'active', deadline: '2024-01-10', description: 'Product packaging redesign' }
                ],
                createdDate: '2023-12-01'
            }
        ];
        saveClients();
    }
    renderClientGrid();
}

function saveClients() {
    localStorage.setItem('dashboardClients', JSON.stringify(clients));
}

function renderClientGrid() {
    const grid = document.getElementById('clientGrid');
    grid.innerHTML = '';

    clients.forEach(client => {
        const clientCard = document.createElement('div');
        clientCard.className = 'client-card';
        clientCard.onclick = () => showClientDetails(client.id);

        const initials = getClientInitials(client.name);
        const activeProjects = client.projects.filter(p => p.status === 'active').length;
        const totalFiles = client.files.length;

        clientCard.innerHTML = `
            <div class="client-header">
                <div class="client-logo">${initials}</div>
                <div class="client-info">
                    <h4>${client.name}</h4>
                    <p>${client.company}</p>
                </div>
            </div>
            <div class="client-stats">
                <span>${activeProjects} active projects</span>
                <span>${totalFiles} files</span>
            </div>
        `;

        grid.appendChild(clientCard);
    });
}

function getClientInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
}

function showClientDetails(clientId) {
    currentClient = clients.find(c => c.id === clientId);
    if (!currentClient) return;

    // Update header
    document.getElementById('detailLogo').textContent = getClientInitials(currentClient.name);
    document.getElementById('detailName').textContent = currentClient.name;
    document.getElementById('detailCompany').textContent = currentClient.company;

    // Show details panel
    document.getElementById('clientDetails').classList.remove('hidden');

    // Load default tab content
    switchClientTab('files');

    // Highlight selected client
    document.querySelectorAll('.client-card').forEach(card => card.classList.remove('active'));
    document.querySelectorAll('.client-card')[clients.findIndex(c => c.id === clientId)].classList.add('active');
}

function closeClientDetails() {
    document.getElementById('clientDetails').classList.add('hidden');
    document.querySelectorAll('.client-card').forEach(card => card.classList.remove('active'));
    currentClient = null;
}

function switchClientTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.client-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelector(`[onclick="switchClientTab('${tabName}')"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.client-tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabName + 'Tab').classList.add('active');

    // Load tab-specific content
    if (tabName === 'files') {
        renderClientFiles();
    } else if (tabName === 'projects') {
        renderClientProjects();
    } else if (tabName === 'info') {
        loadClientForm();
    }
}

function renderClientFiles() {
    const filesContainer = document.getElementById('clientFiles');
    filesContainer.innerHTML = '';

    if (!currentClient) return;

    currentClient.files.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'client-file-item';
        fileItem.onclick = () => openClientFile(file);

        let icon = '📄';
        if (file.type === 'folder') icon = '📁';
        else if (file.type === 'image') icon = '🖼️';
        else if (file.type === 'document') icon = '📋';

        fileItem.innerHTML = `
            <div class="client-file-icon">${icon}</div>
            <div class="client-file-name">${file.name}</div>
        `;

        filesContainer.appendChild(fileItem);
    });
}

function renderClientProjects() {
    const projectsContainer = document.getElementById('clientProjects');
    projectsContainer.innerHTML = '';

    if (!currentClient) return;

    currentClient.projects.forEach(project => {
        const projectItem = document.createElement('div');
        projectItem.className = 'project-item';

        projectItem.innerHTML = `
            <div class="project-info">
                <h5>${project.name}</h5>
                <p>${project.description} • Due: ${project.deadline}</p>
            </div>
            <div class="project-status status-${project.status}">${project.status}</div>
        `;

        projectsContainer.appendChild(projectItem);
    });
}

function loadClientForm() {
    if (!currentClient) return;

    document.getElementById('clientName').value = currentClient.name;
    document.getElementById('clientCompany').value = currentClient.company;
    document.getElementById('clientEmail').value = currentClient.email;
    document.getElementById('clientPhone').value = currentClient.phone;
    document.getElementById('clientWebsite').value = currentClient.website;
    document.getElementById('clientIndustry').value = currentClient.industry;
    document.getElementById('clientNotes').value = currentClient.notes;
}

function addNewClient() {
    const name = prompt('Enter client name:');
    const company = prompt('Enter company name:');

    if (name && company) {
        const newClient = {
            id: Date.now().toString(),
            name: name.trim(),
            company: company.trim(),
            email: '',
            phone: '',
            website: '',
            industry: '',
            notes: '',
            files: [],
            projects: [],
            createdDate: new Date().toISOString().split('T')[0]
        };

        clients.push(newClient);
        saveClients();
        renderClientGrid();
        showClientDetails(newClient.id);
        switchClientTab('info');

        showNotification(`Client ${name} added successfully!`, 'success');
        addToActivityLog('👥', `Added new client: ${name}`, 'now');
    }
}

function saveClientInfo() {
    if (!currentClient) return;

    currentClient.name = document.getElementById('clientName').value;
    currentClient.company = document.getElementById('clientCompany').value;
    currentClient.email = document.getElementById('clientEmail').value;
    currentClient.phone = document.getElementById('clientPhone').value;
    currentClient.website = document.getElementById('clientWebsite').value;
    currentClient.industry = document.getElementById('clientIndustry').value;
    currentClient.notes = document.getElementById('clientNotes').value;

    saveClients();
    renderClientGrid();

    // Update header
    document.getElementById('detailName').textContent = currentClient.name;
    document.getElementById('detailCompany').textContent = currentClient.company;

    showNotification('Client information saved!', 'success');
    addToActivityLog('💾', `Updated client: ${currentClient.name}`, 'now');
}

function deleteClient() {
    if (!currentClient) return;

    if (confirm(`Are you sure you want to delete ${currentClient.name}? This cannot be undone.`)) {
        const clientName = currentClient.name;
        clients = clients.filter(c => c.id !== currentClient.id);
        saveClients();
        renderClientGrid();
        closeClientDetails();

        showNotification(`Client ${clientName} deleted`, 'success');
        addToActivityLog('🗑️', `Deleted client: ${clientName}`, 'now');
    }
}

function uploadClientFile() {
    if (!currentClient) return;

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.style.display = 'none';

    fileInput.addEventListener('change', function(e) {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            files.forEach(file => {
                const clientFile = {
                    name: file.name,
                    type: getFileType(file.name),
                    size: formatFileSize(file.size),
                    uploadDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                };
                currentClient.files.push(clientFile);
            });

            saveClients();
            renderClientFiles();
            showNotification(`${files.length} file(s) uploaded for ${currentClient.name}`, 'success');
            addToActivityLog('📤', `Uploaded ${files.length} files for ${currentClient.name}`, 'now');
        }
    });

    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
}

function createClientFolder() {
    if (!currentClient) return;

    const folderName = prompt('Enter folder name:');
    if (folderName && folderName.trim()) {
        const clientFolder = {
            name: folderName.trim() + '/',
            type: 'folder',
            size: '--',
            uploadDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        };

        currentClient.files.push(clientFolder);
        saveClients();
        renderClientFiles();
        showNotification(`Folder "${folderName}" created for ${currentClient.name}`, 'success');
    }
}

function addClientProject() {
    if (!currentClient) return;

    const projectName = prompt('Enter project name:');
    if (projectName && projectName.trim()) {
        const description = prompt('Enter project description:') || '';
        const deadline = prompt('Enter deadline (YYYY-MM-DD):') || '2024-12-31';

        const newProject = {
            name: projectName.trim(),
            status: 'pending',
            deadline: deadline,
            description: description.trim()
        };

        currentClient.projects.push(newProject);
        saveClients();
        renderClientProjects();
        showNotification(`Project "${projectName}" added for ${currentClient.name}`, 'success');
        addToActivityLog('📋', `Added project: ${projectName}`, 'now');
    }
}

function openClientFile(file) {
    alert(`Opening: ${file.name}\nType: ${file.type}\nSize: ${file.size}\nUploaded: ${file.uploadDate}`);
}

function getFileType(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(ext)) return 'image';
    if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) return 'document';
    if (['mp4', 'mov', 'avi'].includes(ext)) return 'video';
    return 'file';
}

function exportClients() {
    try {
        const clientData = {
            clients: clients,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        const dataStr = JSON.stringify(clientData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `td-clients-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        showNotification('Client data exported successfully!', 'success');
        addToActivityLog('💾', 'Exported client data', 'now');
    } catch (error) {
        showNotification('Export failed: ' + error.message, 'error');
    }
}

function importClients() {
    try {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.json';
        fileInput.style.display = 'none';

        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const importedData = JSON.parse(e.target.result);

                    if (!importedData.clients || !Array.isArray(importedData.clients)) {
                        throw new Error('Invalid client backup file format');
                    }

                    if (confirm('This will replace all current client data. Continue?')) {
                        clients = importedData.clients;
                        saveClients();
                        renderClientGrid();
                        closeClientDetails();

                        showNotification('Client data imported successfully!', 'success');
                        addToActivityLog('📁', 'Imported client data', 'now');
                    }
                } catch (error) {
                    showNotification('Import failed: ' + error.message, 'error');
                }
            };
            reader.readAsText(file);
        });

        document.body.appendChild(fileInput);
        fileInput.click();
        document.body.removeChild(fileInput);
    } catch (error) {
        showNotification('Import failed: ' + error.message, 'error');
    }
}

// Add CSS animation for fadeOut
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        to {
            opacity: 0;
            transform: translateX(-20px);
        }
    }
`;
document.head.appendChild(style);
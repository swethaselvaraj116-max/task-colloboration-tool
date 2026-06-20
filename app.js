/* ==========================================================================
   CollabFlow — Core Application Logic
   ========================================================================== */

// 1. App State & Configurations
const USERS = {
    alice: { id: 'alice', name: 'Alice Chen', avatar: 'AC', color: '#8b5cf6' },
    bob: { id: 'bob', name: 'Bob Jenkins', avatar: 'BJ', color: '#3b82f6' },
    taylor: { id: 'taylor', name: 'Taylor Swift', avatar: 'TS', color: '#ec4899' },
    jordan: { id: 'jordan', name: 'Jordan Lee', avatar: 'JL', color: '#10b981' }
};
window.USERS = USERS;

let state = {
    currentUser: 'alice',
    tasks: [],
    chatMessages: [],
    activities: [],
    simulating: false
};
window.state = state;

// Initial Seeding Mock Data
const INITIAL_TASKS = [
    {
        id: 'task-1',
        title: 'Draft landing page wireframes',
        desc: 'Sketch layouts for the homepage, pricing plans, and dashboard viewports. Keep the typography bold and contrast high.',
        status: 'todo',
        priority: 'high',
        assignees: ['alice', 'jordan'],
        checklist: [
            { id: 'item-1-1', text: 'Desktop layout sketches', completed: true },
            { id: 'item-1-2', text: 'Mobile responsive wireframe details', completed: false },
            { id: 'item-1-3', text: 'Define dark theme palette variants', completed: false }
        ],
        comments: [
            { id: 'c-1', user: 'jordan', text: 'I can help with the desktop wireframes tomorrow!', timestamp: Date.now() - 3600000 * 2 }
        ],
        created: Date.now() - 3600000 * 5,
        history: [
            { id: 'h-1-1', actor: 'alice', action: 'created this task', timestamp: Date.now() - 3600000 * 5 }
        ]
    },
    {
        id: 'task-2',
        title: 'Configure auth middleware & sessions',
        desc: 'Set up JWT authentication, Refresh token rotation, and cookie-based session validation in the gateway server.',
        status: 'inprogress',
        priority: 'high',
        assignees: ['bob'],
        checklist: [
            { id: 'item-2-1', text: 'Create JWT signing key generation', completed: true },
            { id: 'item-2-2', text: 'Add token expiration logic', completed: true },
            { id: 'item-2-3', text: 'Validate route guards in router API', completed: false }
        ],
        comments: [
            { id: 'c-2', user: 'bob', text: 'Auth middleware setup is nearly done, just writing integration tests.', timestamp: Date.now() - 3600000 * 4 }
        ],
        created: Date.now() - 3600000 * 10,
        history: [
            { id: 'h-2-1', actor: 'bob', action: 'started working on this task', timestamp: Date.now() - 3600000 * 4 }
        ]
    },
    {
        id: 'task-3',
        title: 'Refactor state manager architecture',
        desc: 'Migrate old global contexts to modular reducers to prevent unnecessary re-renders on minor card position updates.',
        status: 'inreview',
        priority: 'medium',
        assignees: ['alice', 'taylor'],
        checklist: [
            { id: 'item-3-1', text: 'Map component dependencies', completed: true }
        ],
        comments: [
            { id: 'c-3-1', user: 'taylor', text: 'Looks clean, but we should make sure local storage handles state hydration correctly.', timestamp: Date.now() - 3600000 * 1 },
            { id: 'c-3-2', user: 'alice', text: 'Hydration added! Ready for final code review.', timestamp: Date.now() - 3600000 * 0.5 }
        ],
        created: Date.now() - 3600000 * 12,
        history: [
            { id: 'h-3-1', actor: 'alice', action: 'moved task to In Review', timestamp: Date.now() - 3600000 * 0.5 }
        ]
    },
    {
        id: 'task-4',
        title: 'Optimize image processing pipeline',
        desc: 'Integrate WebP compression logic on profile image upload to reduce storage size requirements by 65%.',
        status: 'done',
        priority: 'low',
        assignees: ['jordan'],
        checklist: [
            { id: 'item-4-1', text: 'Verify WebP compression format compatibility', completed: true },
            { id: 'item-4-2', text: 'Implement fallback format converters', completed: true }
        ],
        comments: [],
        created: Date.now() - 3600000 * 20,
        history: [
            { id: 'h-4-1', actor: 'jordan', action: 'completed this task', timestamp: Date.now() - 3600000 * 2 }
        ]
    }
];

const INITIAL_CHAT = [
    { id: 'msg-1', user: 'jordan', text: 'Hey team! Welcome to the new CollabFlow workspace. Let\'s keep this updated!', timestamp: Date.now() - 3600000 * 3 },
    { id: 'msg-2', user: 'alice', text: 'Absolutely! I set up our core backlog items already.', timestamp: Date.now() - 3600000 * 2.8 },
    { id: 'msg-3', user: 'bob', text: 'I am jumping on the Authentication ticket now.', timestamp: Date.now() - 3600000 * 2.5 }
];

const INITIAL_ACTIVITIES = [
    { id: 'act-1', actor: 'jordan', text: 'completed task "Optimize image processing pipeline"', timestamp: Date.now() - 3600000 * 2, type: 'create' },
    { id: 'act-2', actor: 'alice', text: 'moved task "Refactor state manager architecture" to In Review', timestamp: Date.now() - 3600000 * 0.5, type: 'move' }
];

// 2. Global DOM Selectors
const DOM = {
    kanbanBoard: document.getElementById('kanbanBoard'),
    currentUserBadge: document.getElementById('currentUserBadge'),
    profileDropdown: document.getElementById('profileDropdown'),
    simToggleBtn: document.getElementById('simToggleBtn'),
    simBadge: document.getElementById('simBadge'),
    shareButton: document.getElementById('shareButton'),
    newTaskBtn: document.getElementById('newTaskBtn'),
    
    // Columns
    cols: {
        todo: document.getElementById('body-todo'),
        inprogress: document.getElementById('body-inprogress'),
        inreview: document.getElementById('body-inreview'),
        done: document.getElementById('body-done')
    },
    counts: {
        todo: document.getElementById('count-todo'),
        inprogress: document.getElementById('count-inprogress'),
        inreview: document.getElementById('count-inreview'),
        done: document.getElementById('count-done')
    },

    // Sidebar
    chatTabButton: document.getElementById('chatTabButton'),
    activityTabButton: document.getElementById('activityTabButton'),
    chatTab: document.getElementById('chat-tab'),
    activityTab: document.getElementById('activity-tab'),
    chatMessages: document.getElementById('chatMessages'),
    chatForm: document.getElementById('chatForm'),
    chatInput: document.getElementById('chatInput'),
    chatTypingIndicator: document.getElementById('chatTypingIndicator'),
    activityFeed: document.getElementById('activityFeed'),
    activityIndicator: document.getElementById('activityIndicator'),

    // Task Creation Modal
    taskModal: document.getElementById('taskModal'),
    closeTaskModal: document.getElementById('closeTaskModal'),
    cancelTaskModalBtn: document.getElementById('cancelTaskModalBtn'),
    taskForm: document.getElementById('taskForm'),
    modalTitle: document.getElementById('modalTitle'),
    modalTaskId: document.getElementById('modalTaskId'),
    taskTitleInput: document.getElementById('taskTitleInput'),
    taskStatusInput: document.getElementById('taskStatusInput'),
    taskPriorityInput: document.getElementById('taskPriorityInput'),
    taskDescInput: document.getElementById('taskDescInput'),
    assigneeSelector: document.getElementById('assigneeSelector'),
    checklistBuilder: document.getElementById('checklistBuilder'),
    addChecklistItemBtn: document.getElementById('addChecklistItemBtn'),
    saveTaskBtn: document.getElementById('saveTaskBtn'),

    // Task Details Modal
    taskDetailModal: document.getElementById('taskDetailModal'),
    closeDetailModal: document.getElementById('closeDetailModal'),
    detailPriority: document.getElementById('detailPriority'),
    detailStatus: document.getElementById('detailStatus'),
    detailTitle: document.getElementById('detailTitle'),
    detailDesc: document.getElementById('detailDesc'),
    detailChecklistFraction: document.getElementById('detailChecklistFraction'),
    detailChecklistProgress: document.getElementById('detailChecklistProgress'),
    detailChecklist: document.getElementById('detailChecklist'),
    detailCommentsList: document.getElementById('detailCommentsList'),
    newCommentInput: document.getElementById('newCommentInput'),
    submitCommentBtn: document.getElementById('submitCommentBtn'),
    detailAssignees: document.getElementById('detailAssignees'),
    detailCreated: document.getElementById('detailCreated'),
    detailTaskHistory: document.getElementById('detailTaskHistory'),
    editTaskDetailsBtn: document.getElementById('editTaskDetailsBtn'),
    deleteTaskBtn: document.getElementById('deleteTaskBtn'),

    // Share Modal
    shareModal: document.getElementById('shareModal'),
    closeShareModal: document.getElementById('closeShareModal'),
    shareLinkInput: document.getElementById('shareLinkInput'),
    copyShareLinkBtn: document.getElementById('copyShareLinkBtn'),
    exportDataBtn: document.getElementById('exportDataBtn'),
    importDataTriggerBtn: document.getElementById('importDataTriggerBtn'),
    importFileInput: document.getElementById('importFileInput')
};

// 3. Local Storage & URL Hydration Logic
function saveState() {
    localStorage.setItem('collabflow_state', JSON.stringify(state));
}

function loadState() {
    // A. Check for URL state injection (Shareable Links)
    const urlParams = new URLSearchParams(window.location.search);
    const sharedStateBase64 = urlParams.get('state');
    if (sharedStateBase64) {
        try {
            const decoded = atob(sharedStateBase64);
            const parsed = JSON.parse(decoded);
            if (parsed && Array.isArray(parsed.tasks)) {
                state = parsed;
                window.state = state;
                // Clean URL from state parameters silently
                window.history.replaceState({}, document.title, window.location.pathname);
                saveState();
                showToast('Imported workspace state from link!');
                return;
            }
        } catch (e) {
            console.error('Failed to parse state from URL:', e);
            showToast('Failed to load shared URL state.', true);
        }
    }

    // B. Check LocalStorage
    const localData = localStorage.getItem('collabflow_state');
    if (localData) {
        try {
            state = JSON.parse(localData);
            window.state = state;
        } catch (e) {
            console.error('Failed to parse local storage state:', e);
        }
    } else {
        // C. Seed mock data
        state.tasks = INITIAL_TASKS;
        state.chatMessages = INITIAL_CHAT;
        state.activities = INITIAL_ACTIVITIES;
        saveState();
    }
}

// Helper to show modern visual toasts
function showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.innerHTML = `
        <span class="toast-${isError ? 'error' : 'success'}-icon">
            ${isError ? '✕' : '✓'}
        </span>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    
    // Trigger animations
    setTimeout(() => toast.classList.add('show'), 50);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// 4. Utility Formatting functions
function getAvatarHTML(userId) {
    const user = USERS[userId] || { name: 'Unknown', avatar: '?', color: '#475569' };
    return `<div class="user-avatar" style="background-color: ${user.color}" title="${user.name}">${user.avatar}</div>`;
}

function formatRelativeTime(timestamp) {
    const diffMs = Date.now() - timestamp;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

// 5. State Mutators & rendering dispatchers
function addActivity(actorId, text, type = 'edit') {
    const id = 'act-' + Math.random().toString(36).substr(2, 9);
    state.activities.unshift({ id, actor: actorId, text, timestamp: Date.now(), type });
    // Keep max 50 activity logs
    if (state.activities.length > 50) state.activities.pop();
    
    // Highlight Activity tab indicator if not currently active
    if (!DOM.activityTab.classList.contains('active')) {
        DOM.activityIndicator.classList.add('active');
    }
    
    renderActivityFeed();
    saveState();
}

function addChat(userId, text) {
    const id = 'msg-' + Math.random().toString(36).substr(2, 9);
    state.chatMessages.push({ id, user: userId, text, timestamp: Date.now() });
    
    // Keep max 100 messages
    if (state.chatMessages.length > 100) state.chatMessages.shift();
    
    renderChatMessages();
    saveState();
}

// 6. UI Renderers
function renderAll() {
    renderUserBadge();
    renderBoard();
    renderChatMessages();
    renderActivityFeed();
    updateSimBadge();
}

function renderUserBadge() {
    const current = USERS[state.currentUser];
    DOM.currentUserBadge.innerHTML = `
        ${getAvatarHTML(current.id)}
        <span class="user-name">${current.name}</span>
        <span class="arrow" style="font-size:10px; margin-left: 4px;">▼</span>
    `;

    // Populate profile selector dropdown
    DOM.profileDropdown.innerHTML = '';
    Object.values(USERS).forEach(user => {
        const item = document.createElement('div');
        item.className = `dropdown-item ${user.id === state.currentUser ? 'active' : ''}`;
        item.innerHTML = `
            ${getAvatarHTML(user.id)}
            <span class="user-name">${user.name}</span>
        `;
        item.onclick = () => {
            state.currentUser = user.id;
            saveState();
            renderUserBadge();
            renderChatMessages(); // re-renders layout (self chat orientation)
            DOM.profileDropdown.classList.remove('show');
            showToast(`Switched profile to ${user.name}`);
        };
        DOM.profileDropdown.appendChild(item);
    });
}

function renderBoard() {
    // Clear columns
    Object.keys(DOM.cols).forEach(status => {
        DOM.cols[status].innerHTML = '';
    });

    const statusCounts = { todo: 0, inprogress: 0, inreview: 0, done: 0 };

    state.tasks.forEach(task => {
        statusCounts[task.status]++;
        
        const card = document.createElement('div');
        card.className = 'task-card';
        card.draggable = true;
        card.dataset.id = task.id;
        card.id = `card-${task.id}`;

        // Checklist calculation
        const totalItems = task.checklist.length;
        const completedItems = task.checklist.filter(i => i.completed).length;
        const progressPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
        
        let checklistHTML = '';
        if (totalItems > 0) {
            checklistHTML = `
                <div class="card-checklist-progress">
                    <span>${completedItems}/${totalItems} Checklist</span>
                    <div class="card-progress-bar">
                        <div class="card-progress-fill" style="width: ${progressPct}%"></div>
                    </div>
                </div>
            `;
        }

        // Assignees HTML
        let assigneesHTML = '<div class="avatar-group">';
        task.assignees.forEach(assigneeId => {
            assigneesHTML += getAvatarHTML(assigneeId);
        });
        assigneesHTML += '</div>';

        // Comments Count
        const commentCountHTML = task.comments.length > 0 ? `
            <div class="meta-item" title="Comments">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                <span>${task.comments.length}</span>
            </div>
        ` : '';

        card.innerHTML = `
            <div class="card-header">
                <span class="priority-badge ${task.priority}">${task.priority}</span>
            </div>
            <h3 class="card-title">${escapeHTML(task.title)}</h3>
            <p class="card-desc">${escapeHTML(task.desc || 'No description added.')}</p>
            ${checklistHTML}
            <div class="card-footer">
                ${assigneesHTML}
                <div class="card-meta">
                    ${commentCountHTML}
                    <div class="meta-item">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        <span>${formatRelativeTime(task.created)}</span>
                    </div>
                </div>
            </div>
        `;

        // Event Listeners for Card Click & Dragging
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.user-avatar')) {
                openDetailModal(task.id);
            }
        });

        card.addEventListener('dragstart', (e) => {
            card.classList.add('dragging');
            e.dataTransfer.setData('text/plain', task.id);
            e.dataTransfer.effectAllowed = 'move';
        });

        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
        });

        DOM.cols[task.status].appendChild(card);
    });

    // Render counts & empty column placeholders
    Object.keys(DOM.cols).forEach(status => {
        DOM.counts[status].innerText = statusCounts[status];
        if (statusCounts[status] === 0) {
            DOM.cols[status].innerHTML = `
                <div class="empty-col-message">No tasks here</div>
            `;
        }
    });
}

function renderChatMessages() {
    DOM.chatMessages.innerHTML = '';
    state.chatMessages.forEach(msg => {
        const isSelf = msg.user === state.currentUser;
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-msg ${isSelf ? 'self' : ''}`;
        
        msgDiv.innerHTML = `
            ${getAvatarHTML(msg.user)}
            <div class="chat-msg-bubble">
                <div class="chat-msg-header">
                    <span class="chat-sender-name">${USERS[msg.user]?.name || msg.user}</span>
                    <span class="chat-time">${formatRelativeTime(msg.timestamp)}</span>
                </div>
                <div class="chat-msg-text">${escapeHTML(msg.text)}</div>
            </div>
        `;
        DOM.chatMessages.appendChild(msgDiv);
    });
    // Scroll chat to bottom
    DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
}

function renderActivityFeed() {
    DOM.activityFeed.innerHTML = '';
    state.activities.forEach(act => {
        const actDiv = document.createElement('div');
        actDiv.className = 'activity-item';
        
        // Icon choice
        let iconType = 'edit';
        if (act.type === 'create') iconType = 'create';
        else if (act.type === 'move') iconType = 'move';
        else if (act.type === 'comment') iconType = 'comment';

        const svgCode = getSVGForActivity(iconType);

        actDiv.innerHTML = `
            <div class="activity-icon-container ${act.type}">
                ${svgCode}
            </div>
            <div class="activity-item-details">
                <span class="activity-text">
                    <strong class="activity-actor">${USERS[act.actor]?.name || act.actor}</strong> 
                    ${escapeHTML(act.text)}
                </span>
                <span class="activity-time">${formatRelativeTime(act.timestamp)}</span>
            </div>
        `;
        DOM.activityFeed.appendChild(actDiv);
    });
}

function getSVGForActivity(type) {
    if (type === 'create') {
        return `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
    }
    if (type === 'move') {
        return `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`;
    }
    if (type === 'comment') {
        return `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`;
    }
    return `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>`;
}

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// 7. Drag and Drop Actions
function handleTaskDrop(taskId, targetStatus) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    if (task.status === targetStatus) return; // No change

    const oldStatus = task.status;
    task.status = targetStatus;
    
    // Add history log to task
    const actionText = `moved task from ${oldStatus} to ${targetStatus}`;
    task.history.unshift({
        id: 'h-' + Math.random().toString(36).substr(2, 9),
        actor: state.currentUser,
        action: actionText,
        timestamp: Date.now()
    });

    // Add activity log
    addActivity(state.currentUser, `moved task "${task.title}" to ${targetStatus}`, 'move');
    
    saveState();
    renderBoard();

    // If detail modal is open for this task, sync it
    if (DOM.taskDetailModal.classList.contains('show') && DOM.deleteTaskBtn.dataset.id === taskId) {
        openDetailModal(taskId);
    }
}

// Make globally accessible for HTML file
window.allowDrop = function(e) {
    e.preventDefault();
};

// Set up drag events on column bodies
Object.keys(DOM.cols).forEach(status => {
    const body = DOM.cols[status];
    body.addEventListener('dragover', (e) => {
        e.preventDefault();
        body.classList.add('drag-over');
    });
    body.addEventListener('dragleave', () => {
        body.classList.remove('drag-over');
    });
    body.addEventListener('drop', (e) => {
        body.classList.remove('drag-over');
        e.preventDefault();
        const taskId = e.dataTransfer.getData('text/plain');
        if (taskId) {
            handleTaskDrop(taskId, status);
        }
    });
});

// 8. Modal Management Logic
function openTaskModal(taskId = null) {
    DOM.taskForm.reset();
    DOM.checklistBuilder.innerHTML = '';
    
    // Clear and build assignee chip selectors
    DOM.assigneeSelector.innerHTML = '';
    Object.values(USERS).forEach(user => {
        const chip = document.createElement('div');
        chip.className = 'assignee-chip';
        chip.dataset.id = user.id;
        chip.innerHTML = `${getAvatarHTML(user.id)}<span>${user.name}</span>`;
        chip.onclick = () => chip.classList.toggle('selected');
        DOM.assigneeSelector.appendChild(chip);
    });

    if (taskId) {
        // Edit Mode
        const task = state.tasks.find(t => t.id === taskId);
        if (!task) return;

        DOM.modalTitle.innerText = 'Edit Task Details';
        DOM.modalTaskId.value = task.id;
        DOM.taskTitleInput.value = task.title;
        DOM.taskStatusInput.value = task.status;
        DOM.taskPriorityInput.value = task.priority;
        DOM.taskDescInput.value = task.desc;

        // Select assignees
        task.assignees.forEach(assigneeId => {
            const chip = DOM.assigneeSelector.querySelector(`[data-id="${assigneeId}"]`);
            if (chip) chip.classList.add('selected');
        });

        // Build checklist builders
        task.checklist.forEach(item => addChecklistBuilderRow(item.text, item.id, item.completed));
    } else {
        // Create Mode
        DOM.modalTitle.innerText = 'Create New Task';
        DOM.modalTaskId.value = '';
        
        // Select current user by default as assignee
        const currentChip = DOM.assigneeSelector.querySelector(`[data-id="${state.currentUser}"]`);
        if (currentChip) currentChip.classList.add('selected');
    }

    DOM.taskModal.classList.add('show');
}

function closeTaskModal() {
    DOM.taskModal.classList.remove('show');
}

function addChecklistBuilderRow(text = '', id = '', completed = false) {
    const row = document.createElement('div');
    row.className = 'checklist-builder-item';
    row.dataset.id = id || 'cli-' + Math.random().toString(36).substr(2, 9);
    row.dataset.completed = completed;
    
    row.innerHTML = `
        <input type="text" placeholder="Checklist item objectives..." value="${escapeHTML(text)}">
        <button type="button" class="btn-remove-item" title="Remove item">&times;</button>
    `;

    row.querySelector('.btn-remove-item').onclick = () => row.remove();
    DOM.checklistBuilder.appendChild(row);
}

// 9. Details Modal Logic
function openDetailModal(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    // Badges & Labels
    DOM.detailPriority.innerText = task.priority;
    DOM.detailPriority.className = `detail-priority-badge ${task.priority}`;
    
    let statusLabel = 'To Do';
    if (task.status === 'inprogress') statusLabel = 'In Progress';
    else if (task.status === 'inreview') statusLabel = 'In Review';
    else if (task.status === 'done') statusLabel = 'Completed';
    DOM.detailStatus.innerText = statusLabel;
    
    DOM.detailTitle.innerText = task.title;
    DOM.detailDesc.innerText = task.desc || 'No description provided.';
    DOM.detailCreated.innerText = new Date(task.created).toLocaleString();

    // Checklist Hydration
    DOM.detailChecklist.innerHTML = '';
    let completedCount = 0;
    
    task.checklist.forEach(item => {
        if (item.completed) completedCount++;
        
        const label = document.createElement('label');
        label.className = `checklist-item ${item.completed ? 'checked' : ''}`;
        label.innerHTML = `
            <input type="checkbox" ${item.completed ? 'checked' : ''}>
            <span>${escapeHTML(item.text)}</span>
        `;

        label.querySelector('input').onchange = (e) => {
            item.completed = e.target.checked;
            
            // Log history
            task.history.unshift({
                id: 'h-' + Math.random().toString(36).substr(2, 9),
                actor: state.currentUser,
                action: `${item.completed ? 'completed' : 'uncompleted'} checklist item "${item.text}"`,
                timestamp: Date.now()
            });

            saveState();
            openDetailModal(taskId); // Update details UI
            renderBoard(); // Update card UI progress bar
        };

        DOM.detailChecklist.appendChild(label);
    });

    const totalChecklist = task.checklist.length;
    DOM.detailChecklistFraction.innerText = `${completedCount}/${totalChecklist}`;
    const progressPct = totalChecklist > 0 ? (completedCount / totalChecklist) * 100 : 0;
    DOM.detailChecklistProgress.style.width = `${progressPct}%`;

    // Assignees Hydration
    DOM.detailAssignees.innerHTML = '';
    if (task.assignees.length === 0) {
        DOM.detailAssignees.innerHTML = '<span style="font-size:12px; color: var(--text-muted);">Unassigned</span>';
    } else {
        task.assignees.forEach(assigneeId => {
            const chip = document.createElement('div');
            chip.className = 'detail-assignee-chip';
            chip.innerHTML = `${getAvatarHTML(assigneeId)}<span>${USERS[assigneeId]?.name || assigneeId}</span>`;
            DOM.detailAssignees.appendChild(chip);
        });
    }

    // Task Specific History Log Hydration
    DOM.detailTaskHistory.innerHTML = '';
    task.history.forEach(log => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `<strong>${USERS[log.actor]?.name || log.actor}</strong> ${escapeHTML(log.action)} <span style="font-size:9.5px; color:var(--text-muted)">(${formatRelativeTime(log.timestamp)})</span>`;
        DOM.detailTaskHistory.appendChild(item);
    });

    // Comments Hydration
    DOM.detailCommentsList.innerHTML = '';
    if (task.comments.length === 0) {
        DOM.detailCommentsList.innerHTML = '<div style="font-size: 12.5px; text-align: center; color: var(--text-muted); padding: 14px 0;">No discussion yet. Start the conversation!</div>';
    } else {
        task.comments.forEach(comment => {
            const row = document.createElement('div');
            row.className = 'comment-item';
            row.innerHTML = `
                ${getAvatarHTML(comment.user)}
                <div class="comment-content">
                    <div class="comment-header">
                        <span class="comment-author">${USERS[comment.user]?.name || comment.user}</span>
                        <span class="comment-time">${formatRelativeTime(comment.timestamp)}</span>
                    </div>
                    <div class="comment-body">${escapeHTML(comment.text)}</div>
                </div>
            `;
            DOM.detailCommentsList.appendChild(row);
        });
        // Scroll comment list to bottom
        DOM.detailCommentsList.scrollTop = DOM.detailCommentsList.scrollHeight;
    }

    // Wire action buttons
    DOM.deleteTaskBtn.dataset.id = taskId;
    DOM.editTaskDetailsBtn.onclick = () => {
        DOM.taskDetailModal.classList.remove('show');
        openTaskModal(taskId);
    };

    DOM.taskDetailModal.classList.add('show');
}

function closeDetailModal() {
    DOM.taskDetailModal.classList.remove('show');
}

// 10. Workspace Share mechanics
function openShareModal() {
    // Generate Base64 encoding of state
    const stateStr = JSON.stringify(state);
    const stateBase64 = btoa(unescape(encodeURIComponent(stateStr)));
    const shareLink = `${window.location.origin}${window.location.pathname}?state=${stateBase64}`;
    
    DOM.shareLinkInput.value = shareLink;
    DOM.shareModal.classList.add('show');
}

function closeShareModal() {
    DOM.shareModal.classList.remove('show');
}

function updateSimBadge() {
    if (state.simulating) {
        DOM.simBadge.className = 'badge-status on';
        DOM.simBadge.innerText = 'ON';
    } else {
        DOM.simBadge.className = 'badge-status off';
        DOM.simBadge.innerText = 'OFF';
    }
}

// 11. Event Listeners Wiring
function setupEventListeners() {
    // Top-level headers
    DOM.currentUserBadge.addEventListener('click', (e) => {
        e.stopPropagation();
        DOM.profileDropdown.classList.toggle('show');
    });

    document.addEventListener('click', () => {
        DOM.profileDropdown.classList.remove('show');
    });

    DOM.newTaskBtn.addEventListener('click', () => openTaskModal());
    DOM.closeTaskModal.addEventListener('click', closeTaskModal);
    DOM.cancelTaskModalBtn.addEventListener('click', closeTaskModal);
    DOM.addChecklistItemBtn.addEventListener('click', () => addChecklistBuilderRow());

    // Task Creation Form Submit
    DOM.taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const taskId = DOM.modalTaskId.value;
        const title = DOM.taskTitleInput.value.trim();
        const desc = DOM.taskDescInput.value.trim();
        const status = DOM.taskStatusInput.value;
        const priority = DOM.taskPriorityInput.value;

        // Fetch select assignees
        const assignees = [];
        DOM.assigneeSelector.querySelectorAll('.assignee-chip.selected').forEach(chip => {
            assignees.push(chip.dataset.id);
        });

        // Fetch checklist builder items
        const checklist = [];
        DOM.checklistBuilder.querySelectorAll('.checklist-builder-item').forEach(item => {
            const text = item.querySelector('input').value.trim();
            if (text) {
                checklist.push({
                    id: item.dataset.id,
                    text,
                    completed: item.dataset.completed === 'true'
                });
            }
        });

        if (taskId) {
            // EDITING EXISTING TASK
            const task = state.tasks.find(t => t.id === taskId);
            if (task) {
                const oldStatus = task.status;
                task.title = title;
                task.desc = desc;
                task.status = status;
                task.priority = priority;
                task.assignees = assignees;
                task.checklist = checklist;
                
                // Track update in task history
                task.history.unshift({
                    id: 'h-' + Math.random().toString(36).substr(2, 9),
                    actor: state.currentUser,
                    action: 'updated task details',
                    timestamp: Date.now()
                });

                if (oldStatus !== status) {
                    task.history.unshift({
                        id: 'h-' + Math.random().toString(36).substr(2, 9),
                        actor: state.currentUser,
                        action: `moved task from ${oldStatus} to ${status}`,
                        timestamp: Date.now()
                    });
                    addActivity(state.currentUser, `moved task "${task.title}" to ${status}`, 'move');
                } else {
                    addActivity(state.currentUser, `edited details for task "${task.title}"`, 'edit');
                }
                
                showToast('Task updated successfully');
            }
        } else {
            // CREATING NEW TASK
            const newTask = {
                id: 'task-' + Math.random().toString(36).substr(2, 9),
                title,
                desc,
                status,
                priority,
                assignees,
                checklist,
                comments: [],
                created: Date.now(),
                history: [
                    {
                        id: 'h-' + Math.random().toString(36).substr(2, 9),
                        actor: state.currentUser,
                        action: 'created this task',
                        timestamp: Date.now()
                    }
                ]
            };
            state.tasks.push(newTask);
            addActivity(state.currentUser, `created new task "${title}"`, 'create');
            showToast('Created new task card');
        }

        saveState();
        closeTaskModal();
        renderBoard();
    });

    // Details Modal actions
    DOM.closeDetailModal.addEventListener('click', closeDetailModal);
    
    DOM.deleteTaskBtn.addEventListener('click', () => {
        const taskId = DOM.deleteTaskBtn.dataset.id;
        const taskIndex = state.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            const task = state.tasks[taskIndex];
            if (confirm(`Are you sure you want to delete task "${task.title}"?`)) {
                state.tasks.splice(taskIndex, 1);
                addActivity(state.currentUser, `deleted task "${task.title}"`, 'edit');
                saveState();
                renderBoard();
                closeDetailModal();
                showToast('Task deleted');
            }
        }
    });

    // Comments submission inside details
    DOM.submitCommentBtn.addEventListener('click', () => {
        const taskId = DOM.deleteTaskBtn.dataset.id;
        const task = state.tasks.find(t => t.id === taskId);
        const commentText = DOM.newCommentInput.value.trim();
        
        if (task && commentText) {
            const commentObj = {
                id: 'c-' + Math.random().toString(36).substr(2, 9),
                user: state.currentUser,
                text: commentText,
                timestamp: Date.now()
            };
            task.comments.push(commentObj);
            
            // Add task history
            task.history.unshift({
                id: 'h-' + Math.random().toString(36).substr(2, 9),
                actor: state.currentUser,
                action: 'added a comment',
                timestamp: Date.now()
            });

            addActivity(state.currentUser, `commented on task "${task.title}": "${commentText.substr(0, 30)}..."`, 'comment');
            
            DOM.newCommentInput.value = '';
            saveState();
            openDetailModal(taskId); // Update details UI comment list
            renderBoard(); // Update comments bubble counter on card
        }
    });

    // Chat sidebar submission
    DOM.chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = DOM.chatInput.value.trim();
        if (msg) {
            addChat(state.currentUser, msg);
            DOM.chatInput.value = '';
        }
    });

    // Sidebar tab buttons switching
    DOM.chatTabButton.addEventListener('click', () => {
        DOM.chatTabButton.classList.add('active');
        DOM.activityTabButton.classList.remove('active');
        DOM.chatTab.classList.add('active');
        DOM.activityTab.classList.remove('active');
    });

    DOM.activityTabButton.addEventListener('click', () => {
        DOM.activityTabButton.classList.add('active');
        DOM.chatTabButton.classList.remove('active');
        DOM.activityTab.classList.add('active');
        DOM.chatTab.classList.remove('active');
        // Clear active activities indicator when viewed
        DOM.activityIndicator.classList.remove('active');
    });

    // Share buttons
    DOM.shareButton.addEventListener('click', openShareModal);
    DOM.closeShareModal.addEventListener('click', closeShareModal);
    
    DOM.copyShareLinkBtn.addEventListener('click', () => {
        DOM.shareLinkInput.select();
        DOM.shareLinkInput.setSelectionRange(0, 99999);
        navigator.clipboard.writeText(DOM.shareLinkInput.value).then(() => {
            showToast('Copied state link to clipboard!');
        }).catch(err => {
            showToast('Could not copy link.', true);
        });
    });

    DOM.exportDataBtn.addEventListener('click', () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `collabflow_workspace_${Date.now()}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        showToast('Exported workspace JSON');
    });

    DOM.importDataTriggerBtn.addEventListener('click', () => {
        DOM.importFileInput.click();
    });

    DOM.importFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const parsed = JSON.parse(evt.target.result);
                if (parsed && Array.isArray(parsed.tasks)) {
                    state = parsed;
                    saveState();
                    renderAll();
                    closeShareModal();
                    showToast('Workspace JSON imported successfully!');
                } else {
                    showToast('Invalid workspace data schema.', true);
                }
            } catch (err) {
                showToast('Failed to parse file.', true);
            }
        };
        reader.readAsText(file);
    });

    // Simulation toggle listener
    DOM.simToggleBtn.addEventListener('click', () => {
        state.simulating = !state.simulating;
        saveState();
        updateSimBadge();
        showToast(`Live simulation toggled ${state.simulating ? 'ON' : 'OFF'}`);
    });
}

// Expose API for simulator and global access
window.CollabFlow = {
    get state() { return state; },
    set state(v) { state = v; window.state = v; },
    USERS,
    addActivity,
    addChat,
    saveState,
    renderAll,
    openDetailModal,
    showToast
};

// 12. Application Bootstrapping
window.addEventListener('DOMContentLoaded', () => {
    loadState();
    setupEventListeners();
    renderAll();
});

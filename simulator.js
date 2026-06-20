/* ==========================================================================
   CollabFlow — Real-Time Collaboration Simulator
   ========================================================================== */

const { USERS, addActivity, addChat, saveState, renderAll, openDetailModal, showToast } = window.CollabFlow;

// Random simulated replies/messages
const CHAT_PHRASES = [
    "Just reviewed the wireframes. Looks sleek! 🔥",
    "Writing some test cases for the API gateway.",
    "Can anyone check my pull request for the auth middleware?",
    "Need feedback on the mobile landing layouts, please.",
    "Database configuration looks solid.",
    "Should we use WebP or AVIF format for compressing assets?",
    "I will jump on the state manager refactoring now.",
    "Great work Alice! That state hydration logic is neat.",
    "Going to grab a quick coffee, back in 10 minutes. ☕",
    "Is anyone available for a quick sync?"
];

const COMMENTS_POOL = [
    "I checked this code and it runs perfectly. Nice work!",
    "Can we add a helper script to automate testing this component?",
    "This might break compatibility with Older Safari versions. Let\'s check.",
    "Approved! LGTM.",
    "Let\'s make sure we document this in the README.",
    "We need to optimize the loading performance of this assets pipeline."
];

// Helper to get random item from array
function randItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// Return a collaborator (not the acting user)
function getSimulatedActor() {
    const eligible = Object.keys(USERS).filter(id => id !== window.CollabFlow.state.currentUser);
    return randItem(eligible);
}

// Simulation tick execution
function runSimulationTick() {
    if (!window.CollabFlow.state.simulating) return;

    // Pick random action:
    // 0: Chat message (with typing indicator)
    // 1: Move task
    // 2: Post task comment
    // 3: Toggle checklist item
    const action = Math.floor(Math.random() * 4);
    const actor = getSimulatedActor();

    if (action === 0) {
        simulateChat(actor);
    } else if (action === 1) {
        simulateTaskMove(actor);
    } else if (action === 2) {
        simulateTaskComment(actor);
    } else if (action === 3) {
        simulateChecklistToggle(actor);
    }
}

// SIMULATE CHAT (With Typing Indicator)
function simulateChat(actor) {
    const indicator = document.getElementById('chatTypingIndicator');
    const text = randItem(CHAT_PHRASES);
    const actorName = USERS[actor]?.name || actor;

    if (indicator) {
        indicator.innerHTML = `
            <span class="pulse-indicator" style="background:#a78bfa; box-shadow: 0 0 6px #a78bfa;"></span>
            <span>${actorName} is typing...</span>
        `;
    }

    // Post message after 2.5s typing delay
    setTimeout(() => {
        if (!window.CollabFlow.state.simulating) {
            if (indicator) indicator.innerHTML = '';
            return;
        }
        if (indicator) indicator.innerHTML = '';
        addChat(actor, text);
        showToast(`New chat from ${actorName}`);
    }, 2500);
}

// SIMULATE TASK MOVE
function simulateTaskMove(actor) {
    if (window.CollabFlow.state.tasks.length === 0) return;

    const task = randItem(window.CollabFlow.state.tasks);
    const columns = ['todo', 'inprogress', 'inreview', 'done'];
    const currentIdx = columns.indexOf(task.status);
    
    // Choose a status different from current status
    let nextIdx = (currentIdx + Math.floor(Math.random() * 3) + 1) % 4;
    const targetStatus = columns[nextIdx];
    const oldStatus = task.status;

    task.status = targetStatus;
    
    const actionText = `moved task from ${oldStatus} to ${targetStatus}`;
    task.history.unshift({
        id: 'h-sim-' + Math.random().toString(36).substr(2, 9),
        actor: actor,
        action: actionText,
        timestamp: Date.now()
    });

    addActivity(actor, `moved task "${task.title}" to ${targetStatus}`, 'move');
    saveState();
    renderAll();
    
    // Animate moved card
    const cardEl = document.getElementById(`card-${task.id}`);
    if (cardEl) {
        cardEl.style.transition = 'none';
        cardEl.style.transform = 'scale(1.08)';
        cardEl.style.borderColor = USERS[actor]?.color || '#8b5cf6';
        setTimeout(() => {
            cardEl.style.transition = 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)';
            cardEl.style.transform = '';
            cardEl.style.borderColor = '';
        }, 1200);
    }

    const actorName = USERS[actor]?.name || actor;
    showToast(`${actorName} moved "${task.title}"`);

    // Update Detail modal if currently viewing this task
    const detailModal = document.getElementById('taskDetailModal');
    const deleteBtn = document.getElementById('deleteTaskBtn');
    if (detailModal && detailModal.classList.contains('show') && deleteBtn.dataset.id === task.id) {
        openDetailModal(task.id);
    }
}

// SIMULATE TASK COMMENT
function simulateTaskComment(actor) {
    if (window.CollabFlow.state.tasks.length === 0) return;

    const task = randItem(window.CollabFlow.state.tasks);
    const text = randItem(COMMENTS_POOL);

    task.comments.push({
        id: 'c-sim-' + Math.random().toString(36).substr(2, 9),
        user: actor,
        text: text,
        timestamp: Date.now()
    });

    task.history.unshift({
        id: 'h-sim-' + Math.random().toString(36).substr(2, 9),
        actor: actor,
        action: 'added a comment',
        timestamp: Date.now()
    });

    addActivity(actor, `commented on task "${task.title}": "${text.substr(0, 30)}..."`, 'comment');
    saveState();
    renderAll();

    const actorName = USERS[actor]?.name || actor;
    showToast(`${actorName} commented on "${task.title}"`);

    // Update Detail modal if currently viewing this task
    const detailModal = document.getElementById('taskDetailModal');
    const deleteBtn = document.getElementById('deleteTaskBtn');
    if (detailModal && detailModal.classList.contains('show') && deleteBtn.dataset.id === task.id) {
        openDetailModal(task.id);
    }
}

// SIMULATE CHECKLIST TOGGLE
function simulateChecklistToggle(actor) {
    // Find tasks with checklists
    const eligibleTasks = window.CollabFlow.state.tasks.filter(t => t.checklist && t.checklist.length > 0);
    if (eligibleTasks.length === 0) return;

    const task = randItem(eligibleTasks);
    const item = randItem(task.checklist);

    item.completed = !item.completed;

    task.history.unshift({
        id: 'h-sim-' + Math.random().toString(36).substr(2, 9),
        actor: actor,
        action: `${item.completed ? 'completed' : 'uncompleted'} checklist item "${item.text}"`,
        timestamp: Date.now()
    });

    addActivity(actor, `${item.completed ? 'completed' : 'uncompleted'} checklist item "${item.text}" on task "${task.title}"`, 'edit');
    saveState();
    renderAll();

    const actorName = USERS[actor]?.name || actor;
    showToast(`${actorName} updated checklist on "${task.title}"`);

    // Update Detail modal if currently viewing this task
    const detailModal = document.getElementById('taskDetailModal');
    const deleteBtn = document.getElementById('deleteTaskBtn');
    if (detailModal && detailModal.classList.contains('show') && deleteBtn.dataset.id === task.id) {
        openDetailModal(task.id);
    }
}

// Boot simulation interval checking every 6 to 10 seconds randomly
function startSimulationEngine() {
    function scheduleNext() {
        const nextDelay = 6000 + Math.random() * 5000; // 6s - 11s delay
        setTimeout(() => {
            runSimulationTick();
            scheduleNext();
        }, nextDelay);
    }
    scheduleNext();
}

// Start execution
startSimulationEngine();

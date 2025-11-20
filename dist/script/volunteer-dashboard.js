// volunteer-dashboard.js — Manage volunteer dashboard logic and real-time tasks
import { listenToVolunteerTasks, updateTaskStatus, formatTimestamp } from './firebase-tasks.js';
import { getVolunteerById } from './firebase-volunteers.js';
import { auth } from '../../firebase-config.js';

let volunteerEmail = localStorage.getItem('volunteerEmail');
let volunteerId = localStorage.getItem('volunteerId');
let tasksUnsubscribe = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
  // Verify volunteer is logged in
  if (!volunteerEmail || !volunteerId) {
    window.location.href = 'volunteer-login.html';
    return;
  }

  // Set profile info
  const namePart = volunteerEmail.split('@')[0];
  document.getElementById('volNameDisplay').textContent = namePart.charAt(0).toUpperCase() + namePart.slice(1);
  document.getElementById('volAvatar').textContent = namePart.charAt(0).toUpperCase();

  // Start listening to tasks
  startTaskListener();
});

/**
 * Start real-time listener for volunteer tasks
 */
function startTaskListener() {
  tasksUnsubscribe = listenToVolunteerTasks(volunteerEmail, (tasks) => {
    console.log('📡 Tasks received:', tasks.length);
    renderTasks(tasks);
    updateTaskStats(tasks);
  });
}

/**
 * Render tasks in the dashboard
 */
window.renderTasks = function(tasks) {
  const container = document.getElementById('tasksContainer');
  if (!container) return;

  if (tasks.length === 0) {
    container.innerHTML = '<div class="empty-state" style="padding:20px; text-align:center; color:#9fb2c6;">No tasks assigned yet</div>';
    return;
  }

  container.innerHTML = '';
  tasks.forEach(task => {
    const div = document.createElement('div');
    div.className = 'task-item';
    div.id = 'task-' + task.id;

    const statusColor = task.status === 'Done' ? '#4ade80' : task.status === 'In Progress' ? '#fbbf24' : '#9fb2c6';
    const createdDate = formatTimestamp(task.createdAt);

    div.innerHTML = `
      <div class="task-header">
        <div>
          <div class="task-title">${escapeHtml(task.title)}</div>
          <div class="task-meta">${createdDate}</div>
        </div>
        <div class="task-status" style="color:${statusColor}">${task.status}</div>
      </div>

      <div class="task-body">
        <div class="task-field"><strong>Description:</strong> ${escapeHtml(task.description)}</div>
        <div class="task-field"><strong>Location:</strong> ${escapeHtml(task.location)}</div>
        <div class="task-field"><strong>Deadline:</strong> ${escapeHtml(task.deadline || 'Not specified')}</div>
      </div>

      <div class="task-actions">
        <select class="status-select" onchange="updateTaskStatusFromUI('${task.id}', this.value)">
          <option value="Not Started" ${task.status === 'Not Started' ? 'selected' : ''}>Not Started</option>
          <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Done" ${task.status === 'Done' ? 'selected' : ''}>Done</option>
        </select>
      </div>

      <div class="task-notes" id="notes-${task.id}">
        <textarea class="notes-input" id="notes-textarea-${task.id}" placeholder="Add notes..." style="width:100%; padding:8px; border-radius:6px; border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.02); color:#fff; resize:vertical; min-height:60px;">${escapeHtml(task.notes || '')}</textarea>
        <button class="btn btn-primary" onclick="saveTaskNotes('${task.id}')" style="margin-top:8px;">Save Notes</button>
      </div>
    `;
    container.appendChild(div);
  });
};

/**
 * Update task status from UI
 */
window.updateTaskStatusFromUI = async function(taskId, newStatus) {
  try {
    await updateTaskStatus(taskId, newStatus);
    addNotification(`✅ Task status updated: ${newStatus}`);
  } catch (err) {
    console.error('Error updating task:', err);
    alert('Failed to update task status');
  }
};

/**
 * Save task notes
 */
window.saveTaskNotes = async function(taskId) {
  try {
    const notesText = document.getElementById('notes-textarea-' + taskId).value;
    await updateTaskStatus(taskId, null, notesText); // null = don't change status
    addNotification('✅ Notes saved');
  } catch (err) {
    console.error('Error saving notes:', err);
    alert('Failed to save notes');
  }
};

/**
 * Update task statistics
 */
function updateTaskStats(tasks) {
  const notStarted = tasks.filter(t => t.status === 'Not Started').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const done = tasks.filter(t => t.status === 'Done').length;

  if (document.getElementById('statNotStarted')) {
    document.getElementById('statNotStarted').textContent = notStarted;
  }
  if (document.getElementById('statInProgress')) {
    document.getElementById('statInProgress').textContent = inProgress;
  }
  if (document.getElementById('statDone')) {
    document.getElementById('statDone').textContent = done;
  }
};

/**
 * Add notification
 */
function addNotification(text) {
  const panel = document.getElementById('notificationsPanel');
  if (!panel) return;

  const el = document.createElement('div');
  el.className = 'notif-item';
  el.innerHTML = `<div style="display:flex;justify-content:space-between"><div>${escapeHtml(text)}</div><div class="small-muted">${new Date().toLocaleTimeString()}</div></div>`;
  panel.prepend(el);

  // Auto-remove after 5 seconds
  setTimeout(() => el.remove(), 5000);
}

/**
 * HTML escape helper
 */
function escapeHtml(s) {
  if (!s) return '';
  return String(s).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

/**
 * Logout
 */
window.logout = function() {
  if (tasksUnsubscribe) tasksUnsubscribe();
  localStorage.removeItem('volunteerEmail');
  localStorage.removeItem('volunteerId');
  localStorage.removeItem('userRole');
  window.location.href = 'volunteer-login.html';
};

/**
 * Show/hide sections
 */
window.showSection = function(section) {
  const sections = document.querySelectorAll('[data-section]');
  sections.forEach(s => s.style.display = 'none');
  
  const target = document.querySelector(`[data-section="${section}"]`);
  if (target) target.style.display = 'block';
};

/**
 * Toggle notifications panel
 */
window.toggleNotifications = function() {
  const panel = document.getElementById('notificationsPanel');
  if (!panel) return;
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
};

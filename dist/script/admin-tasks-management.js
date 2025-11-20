// admin-tasks-management.js — Manage volunteer tasks from admin dashboard
import { 
  assignTaskToVolunteer, 
  getAllTasks, 
  deleteTask, 
  listenToAllTasks 
} from './firebase-tasks.js';
import { 
  createVolunteer, 
  getAllVolunteers, 
  deleteVolunteer 
} from './firebase-volunteers.js';
import { auth } from '../../firebase-config.js';

let tasksUnsubscribe = null;

/**
 * Start listening to all tasks
 */
export function startTaskListener(callback) {
  try {
    const q = query(collection(db, 'tasks'));
    tasksUnsubscribe = onSnapshot(q, (snapshot) => {
      const tasks = [];
      snapshot.forEach(doc => {
        tasks.push({ id: doc.id, ...doc.data() });
      });
      tasks.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      callback(tasks);
    });
  } catch (err) {
    console.error('Error listening to tasks:', err);
  }
}

export function stopTaskListener() {
  if (tasksUnsubscribe) tasksUnsubscribe();
}

/**
 * Create new volunteer (admin)
 */
export async function createNewVolunteer(email, password) {
  try {
    const result = await createVolunteer(email, password);
    addAdminNotification(`✅ Volunteer created: ${email}`);
    return result;
  } catch (err) {
    console.error('Error creating volunteer:', err);
    throw err;
  }
}

/**
 * Delete volunteer (admin)
 */
export async function deleteVolunteerByAdmin(userId, volunteerEmail) {
  try {
    await deleteVolunteer(userId);
    addAdminNotification(`🗑️ Volunteer deleted: ${volunteerEmail}`);
    return { success: true };
  } catch (err) {
    console.error('Error deleting volunteer:', err);
    throw err;
  }
}

/**
 * Assign task to volunteer
 */
export async function assignNewTask(taskData) {
  try {
    const result = await assignTaskToVolunteer(taskData);
    addAdminNotification(`📋 Task assigned: ${taskData.title} → ${taskData.assignedTo}`);
    return result;
  } catch (err) {
    console.error('Error assigning task:', err);
    throw err;
  }
}

/**
 * Delete task
 */
export async function deleteTaskByAdmin(taskId) {
  try {
    await deleteTask(taskId);
    addAdminNotification(`🗑️ Task deleted: ${taskId}`);
    return { success: true };
  } catch (err) {
    console.error('Error deleting task:', err);
    throw err;
  }
}

/**
 * Get all volunteers for UI
 */
export async function loadVolunteersForAdmin() {
  try {
    return await getAllVolunteers();
  } catch (err) {
    console.error('Error loading volunteers:', err);
    return [];
  }
}

/**
 * Add notification to admin
 */
function addAdminNotification(text) {
  if (window.addNotification) {
    window.addNotification(text);
  }
}

/**
 * Import needed Firebase functions
 */
import { 
  getFirestore, 
  collection, 
  query,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js';

const db = getFirestore();

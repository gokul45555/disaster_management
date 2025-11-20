// firebase-tasks.js — Manage volunteer tasks in Firestore
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  getDoc,
  updateDoc,
  query, 
  where, 
  getDocs,
  onSnapshot,
  deleteDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js';
import { auth } from '../../firebase-config.js';

const db = getFirestore();

/**
 * Assign task to volunteer (Admin only)
 * Task fields: title, description, location, deadline, assignedTo (email)
 */
export async function assignTaskToVolunteer(taskData) {
  try {
    const taskPayload = {
      title: taskData.title,
      description: taskData.description,
      location: taskData.location,
      deadline: taskData.deadline,
      assignedTo: taskData.assignedTo, // volunteer email
      assignedBy: auth.currentUser?.email || 'admin',
      status: 'Not Started', // Not Started, In Progress, Done
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      notes: ''
    };

    const docRef = await addDoc(collection(db, 'tasks'), taskPayload);
    console.log('✅ Task assigned:', docRef.id, 'to', taskData.assignedTo);
    return { success: true, taskId: docRef.id };
  } catch (err) {
    console.error('❌ Error assigning task:', err.message);
    throw err;
  }
}

/**
 * Get tasks assigned to volunteer
 */
export async function getVolunteerTasks(volunteerEmail) {
  try {
    const q = query(
      collection(db, 'tasks'),
      where('assignedTo', '==', volunteerEmail)
    );
    const snapshot = await getDocs(q);
    const tasks = [];
    snapshot.forEach(doc => {
      tasks.push({ id: doc.id, ...doc.data() });
    });
    // Sort by newest first
    tasks.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    return tasks;
  } catch (err) {
    console.error('Error fetching volunteer tasks:', err);
    return [];
  }
}

/**
 * Real-time listener for volunteer tasks
 */
export function listenToVolunteerTasks(volunteerEmail, callback) {
  try {
    const q = query(
      collection(db, 'tasks'),
      where('assignedTo', '==', volunteerEmail)
    );
    let _initial = true;
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasks = [];
      // notify only for newly added docs after initial load
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' && !_initial) {
          const newTask = { id: change.doc.id, ...change.doc.data() };
          if (window.addNotification) window.addNotification(`📋 New task: ${newTask.title}`);
        }
      });

      snapshot.forEach(doc => {
        tasks.push({ id: doc.id, ...doc.data() });
      });
      // Sort by newest first
      tasks.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      callback(tasks);
      _initial = false;
    });
    
    return unsubscribe;
  } catch (err) {
    console.error('Error setting up task listener:', err);
  }
}

/**
 * Update task status (Volunteer can update their tasks)
 * Status: 'Not Started', 'In Progress', 'Done'
 */
export async function updateTaskStatus(taskId, newStatus, notes = '') {
  try {
    const updatePayload = {
      updatedAt: serverTimestamp(),
    };
    
    // Only update status if it's provided (not null)
    if (newStatus) {
      updatePayload.status = newStatus;
      console.log('✅ Task status updated:', taskId, '→', newStatus);
    }
    
    // Always update notes if provided
    if (notes !== undefined && notes !== null) {
      updatePayload.notes = notes;
      console.log('✅ Task notes updated:', taskId);
    }

    await updateDoc(doc(db, 'tasks', taskId), updatePayload);
    return { success: true };
  } catch (err) {
    console.error('Error updating task:', err);
    throw err;
  }
}

/**
 * Get task by ID
 */
export async function getTaskById(taskId) {
  try {
    const docSnap = await getDoc(doc(db, 'tasks', taskId));
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() };
  } catch (err) {
    console.error('Error fetching task:', err);
    return null;
  }
}

/**
 * Get all tasks (for admin)
 */
export async function getAllTasks() {
  try {
    console.log('🔍 Fetching all tasks...');
    const snapshot = await getDocs(collection(db, 'tasks'));
    const tasks = [];
    snapshot.forEach(doc => {
      tasks.push({ id: doc.id, ...doc.data() });
    });
    console.log('✅ Found', tasks.length, 'tasks');
    return tasks;
  } catch (err) {
    console.error('❌ Error fetching tasks:', err.message, err.code);
    if (err.code === 'permission-denied') {
      console.error('Permission denied: Check Firestore security rules for "tasks" collection');
    }
    return [];
  }
}

/**
 * Delete task (Admin only)
 */
export async function deleteTask(taskId) {
  try {
    await deleteDoc(doc(db, 'tasks', taskId));
    console.log('✅ Task deleted:', taskId);
    return { success: true };
  } catch (err) {
    console.error('Error deleting task:', err);
    throw err;
  }
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleString();
}

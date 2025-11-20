// firebase-volunteers.js — Manage volunteers in Firestore and Firebase Auth
import { 
  createUserWithEmailAndPassword, 
  deleteUser, 
  signInWithEmailAndPassword 
} from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  deleteDoc, 
  query, 
  where, 
  getDocs,
  updateDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js';
import { auth } from '../../firebase-config.js';

const db = getFirestore();

/**
 * Create new volunteer (Admin only)
 * Creates Firebase Auth user and Firestore record
 */
export async function createVolunteer(email, password) {
  try {
    // Create Firebase Auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const userId = userCredential.user.uid;

    // Create Firestore volunteer record
    const volunteerData = {
      email: email,
      userId: userId,
      role: 'volunteer',
      status: 'active',
      tasksAssigned: [],
      createdAt: serverTimestamp(),
      createdBy: auth.currentUser?.email || 'admin'
    };

    await setDoc(doc(db, 'volunteers', userId), volunteerData);
    console.log('✅ Volunteer created:', email, 'UID:', userId);
    return { success: true, userId, email };
  } catch (err) {
    console.error('❌ Error creating volunteer:', err.message);
    throw err;
  }
}

/**
 * Get volunteer data by email
 */
export async function getVolunteerByEmail(email) {
  try {
    const q = query(collection(db, 'volunteers'), where('email', '==', email));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
  } catch (err) {
    console.error('Error fetching volunteer:', err);
    return null;
  }
}

/**
 * Get volunteer data by userId
 */
export async function getVolunteerById(userId) {
  try {
    const docSnap = await getDoc(doc(db, 'volunteers', userId));
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() };
  } catch (err) {
    console.error('Error fetching volunteer:', err);
    return null;
  }
}

/**
 * Delete volunteer (Admin only)
 * Deletes Firebase Auth user and Firestore record
 */
export async function deleteVolunteer(userId) {
  try {
    // Get volunteer info
    const volunteer = await getVolunteerById(userId);
    if (!volunteer) throw new Error('Volunteer not found');

    // Sign in as volunteer temporarily to delete auth user
    // Note: This requires the volunteer's password - better approach is to use admin SDK
    // For now, just delete Firestore record
    await deleteDoc(doc(db, 'volunteers', userId));
    
    console.log('✅ Volunteer deleted:', volunteer.email);
    return { success: true };
  } catch (err) {
    console.error('❌ Error deleting volunteer:', err.message);
    throw err;
  }
}

/**
 * Update volunteer tasks list
 */
export async function updateVolunteerTasks(userId, taskIds) {
  try {
    await updateDoc(doc(db, 'volunteers', userId), {
      tasksAssigned: taskIds
    });
    console.log('✅ Volunteer tasks updated:', userId);
  } catch (err) {
    console.error('Error updating volunteer tasks:', err);
    throw err;
  }
}

/**
 * Get all volunteers
 */
export async function getAllVolunteers() {
  try {
    console.log('🔍 Fetching all volunteers...');
    const snapshot = await getDocs(collection(db, 'volunteers'));
    const volunteers = [];
    snapshot.forEach(doc => {
      volunteers.push({ id: doc.id, ...doc.data() });
    });
    console.log('✅ Found', volunteers.length, 'volunteers');
    return volunteers;
  } catch (err) {
    console.error('❌ Error fetching volunteers:', err.message, err.code);
    if (err.code === 'permission-denied') {
      console.error('Permission denied: Check Firestore security rules for "volunteers" collection');
    }
    return [];
  }
}

/**
 * Volunteer login with Firebase Auth
 */
export async function volunteerLogin(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userId = userCredential.user.uid;
    const volunteer = await getVolunteerById(userId);
    
    if (!volunteer) {
      throw new Error('Volunteer record not found');
    }
    
    console.log('✅ Volunteer logged in:', email);
    return { success: true, userId, volunteer };
  } catch (err) {
    console.error('❌ Login error:', err.message);
    throw err;
  }
}

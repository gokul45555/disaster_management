// sos-firebase.js — store SOS alerts to Firestore with user details
import { getFirestore, collection, addDoc, serverTimestamp, query, where, onSnapshot } from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js';
import { auth } from '../../firebase-config.js';

const db = getFirestore();

// Store SOS alert to Firestore
export async function storeSOSAlert(data) {
  try {
    console.log('📡 storeSOSAlert: Starting write to Firestore...');
    const currentUser = auth.currentUser;
    const userId = currentUser ? currentUser.uid : 'anonymous';
    const userEmail = currentUser ? currentUser.email : data.phone || 'unknown';

    const alertData = {
      userId: userId,
      name: data.name || 'Anonymous',
      email: userEmail,
      phone: data.phone || '',
      disasterType: data.disasterType,
      location: data.location,
      latitude: data.latitude || null,
      longitude: data.longitude || null,
      description: data.description,
      media: data.media || null,
      status: 'Pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    console.log('📝 Alert payload:', alertData);
    const docRef = await addDoc(collection(db, 'sos_alerts'), alertData);
    console.log('✅ SOS Alert stored with ID:', docRef.id);
    return { success: true, id: docRef.id, data: alertData };
  } catch (err) {
    console.error('❌ Error storing SOS alert:', err.message, err.code);
    // Check for common Firebase errors
    if (err.code === 'permission-denied') {
      throw new Error('Permission denied: Check Firestore security rules');
    }
    if (err.code === 'not-initialized') {
      throw new Error('Firestore not initialized');
    }
    throw err;
  }
}

// Real-time listener for all SOS alerts (for admin)
export function listenToAllAlerts(callback) {
  try {
    console.log('👂 Setting up listener for all SOS alerts...');
    const q = query(collection(db, 'sos_alerts'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alerts = [];
      snapshot.forEach((doc) => {
        alerts.push({ id: doc.id, ...doc.data() });
      });
      // Sort by newest first
      alerts.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      console.log('📋 Received', alerts.length, 'alerts');
      callback(alerts);
    }, (err) => {
      console.error('❌ Listener error:', err.message, err.code);
      if (err.code === 'permission-denied') {
        console.error('Permission denied reading sos_alerts. Check Firestore rules.');
      }
    });
    return unsubscribe;
  } catch (err) {
    console.error('❌ Error listening to alerts:', err);
  }
}

// Listen to user's own alerts
export function listenToUserAlerts(userId, callback) {
  try {
    const q = query(collection(db, 'sos_alerts'), where('userId', '==', userId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alerts = [];
      snapshot.forEach((doc) => {
        alerts.push({ id: doc.id, ...doc.data() });
      });
      callback(alerts);
    }, (err) => {
      console.error('❌ User alerts listener error:', err.message, err.code);
    });
    return unsubscribe;
  } catch (err) {
    console.error('❌ Error listening to user alerts:', err);
  }
}

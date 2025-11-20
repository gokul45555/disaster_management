// admin-dashboard-firestore.js — Real-time Firestore listener for admin dashboard
import { getFirestore, collection, query, onSnapshot, deleteDoc, doc, updateDoc } from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js';
import { auth } from './../firebase-config.js';

const db = getFirestore();

// Track current listener unsubscribe function
let alertsUnsubscribe = null;
let _alertsInitialLoad = true;

/**
 * Start real-time listener on sos_alerts collection
 * Calls callback(alerts) whenever collection changes
 * alerts = array of {id, userId, name, email, phone, disasterType, location, latitude, longitude, description, status, createdAt}
 */
export function listenToSOSAlerts(callback) {
  try {
    if (alertsUnsubscribe) alertsUnsubscribe(); // cleanup old listener

    const q = query(collection(db, 'sos_alerts'));
    
    alertsUnsubscribe = onSnapshot(q, (snapshot) => {
      console.log('📡 Admin received snapshot with', snapshot.docs.length, 'alerts');
      const alerts = [];
      const isInitial = _alertsInitialLoad;
      snapshot.docChanges().forEach((change) => {
        const doc = change.doc;
        const data = doc.data();
        const alert = {
          id: doc.id,
          ...data,
        };
        alerts.push(alert);

        // Fire notification on new alerts (skip notifications for the initial snapshot)
        if (change.type === 'added' && !isInitial) {
          console.log('🆕 New alert detected:', alert.id);
          notifyNewAlert(alert);
        }
      });
      _alertsInitialLoad = false;

      // Sort by newest first
      alerts.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      });

      callback(alerts);
    }, (err) => {
      console.error('❌ Firestore listener error:', err.message, err.code);
      if (err.code === 'permission-denied') {
        alert('⚠️ Permission denied accessing sos_alerts. Check Firestore security rules.');
        console.error('Update rules to allow admin read access.');
      }
    });

    return alertsUnsubscribe;
  } catch (err) {
    console.error('Error setting up Firestore listener:', err);
  }
}

/**
 * Stop listening to alerts
 */
export function stopListeningToAlerts() {
  if (alertsUnsubscribe) {
    alertsUnsubscribe();
    alertsUnsubscribe = null;
  }
}

/**
 * Update alert status in Firestore
 */
export async function updateSOSAlertStatus(alertId, newStatus) {
  try {
    const alertRef = doc(db, 'sos_alerts', alertId);
    await updateDoc(alertRef, {
      status: newStatus,
      updatedAt: new Date(),
    });
    console.log(`Alert ${alertId} updated to ${newStatus}`);
  } catch (err) {
    console.error('Error updating alert status:', err);
    throw err;
  }
}

/**
 * Delete SOS alert from Firestore
 */
export async function deleteSOSAlert(alertId) {
  try {
    const alertRef = doc(db, 'sos_alerts', alertId);
    await deleteDoc(alertRef);
    console.log(`Alert ${alertId} deleted`);
  } catch (err) {
    console.error('Error deleting alert:', err);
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

/**
 * Format location string
 */
export function formatLocation(lat, lng, fullLocation) {
  if (lat && lng) {
    return `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`;
  }
  return fullLocation || 'Unknown';
}

/**
 * Trigger notification for new alert (internal)
 */
function notifyNewAlert(alert) {
  const text = `🚨 New SOS from ${alert.name || 'Anonymous'}: ${alert.disasterType} at ${alert.location || 'unknown location'}`;
  if (window.addNotification) {
    window.addNotification(text);
  }
  // Optional: browser notification
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Disaster Relief Alert', {
      body: text,
      icon: 'https://cdn-icons-png.flaticon.com/512/3050/3050066.png',
    });
  }
}

/**
 * Request browser notification permission (call once at page load)
 */
export function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

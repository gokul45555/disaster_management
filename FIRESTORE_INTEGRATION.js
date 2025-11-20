// FIRESTORE SOS INTEGRATION GUIDE
// ====================================
// This document explains the complete flow for storing and displaying SOS alerts via Firestore

/*
 * ARCHITECTURE OVERVIEW
 * =====================
 * 
 * User Flow:
 * 1. User fills SOS form on sos.html
 * 2. Form submit → sos.js (module script)
 * 3. sos.js calls storeSOSAlert() from sos-firebase.js
 * 4. storeSOSAlert() writes to Firestore "sos_alerts" collection with:
 *    - userId (from auth.currentUser.uid)
 *    - Full alert details: name, phone, disasterType, location, description, lat/lng, etc.
 *    - Timestamp (serverTimestamp)
 *    - Status: 'Pending' (initially)
 * 
 * Admin Flow:
 * 1. Admin logs in via admin-login.html
 * 2. Admin-dashboard.html loads
 * 3. admin-dashboard-firestore.js sets up real-time listener (onSnapshot)
 * 4. Firestore listener calls renderAlertsFromFirestore() with array of alerts
 * 5. Each alert displays with: name, place, disaster type, description, phone, coordinates
 * 6. Admin can: Accept, Mark Rescued, Delete
 * 7. Each action updates Firestore and triggers notifications
 * 
 * FILES MODIFIED/CREATED
 * ======================
 * 
 * NEW FILES:
 * - frontend/script/sos-firebase.js       ← Firestore write/listen functions
 * - frontend/script/admin-dashboard-firestore.js ← Real-time alert listener + notifications
 * 
 * MODIFIED FILES:
 * - firebase-config.js                     ← Added getFirestore() import + firestore export
 * - frontend/script/sos.js                 ← Now imports storeSOSAlert, uses Firestore
 * - frontend/html/sos.html                 ← Changed sos.js to type="module"
 * - frontend/html/admin-dashboard.html     ← Added Firestore listener + alert rendering
 * 
 * FIRESTORE SCHEMA
 * ================
 * Collection: "sos_alerts"
 * 
 * Document fields:
 * {
 *   userId: string              // Firebase Auth UID
 *   name: string                // Victim name
 *   email: string               // User email (from auth) or phone
 *   phone: string               // Contact phone
 *   disasterType: string        // Flood, Fire, Earthquake, etc.
 *   location: string            // Full location description (e.g. "13.0827, 80.2707")
 *   latitude: number            // Numeric latitude
 *   longitude: number           // Numeric longitude
 *   description: string         // Detailed situation description
 *   media: string or null       // Filename if media uploaded
 *   status: string              // 'Pending', 'Accepted', 'Rescued'
 *   createdAt: timestamp        // Server timestamp (auto)
 *   updatedAt: timestamp        // Server timestamp (auto)
 * }
 * 
 * KEY FUNCTIONS
 * =============
 * 
 * 1. storeSOSAlert(data) — stores alert to Firestore
 *    Params: { name, phone, disasterType, location, latitude, longitude, description, media }
 *    Returns: { success: true, id, data }
 *    
 * 2. listenToSOSAlerts(callback) — real-time listener on admin
 *    Calls callback(alerts) whenever collection changes
 *    Alerts sorted by newest first
 *    Triggers notifyNewAlert() on new documents
 *    
 * 3. updateSOSAlertStatus(alertId, newStatus) — update status
 *    Updates Firestore document and updatedAt timestamp
 *    
 * 4. deleteSOSAlert(alertId) — delete alert from Firestore
 *    Removes document from collection
 *    
 * 5. formatTimestamp(timestamp) — format Firestore timestamp
 *    Converts to locale string
 *    
 * AUTHENTICATION & SECURITY
 * ==========================
 * 
 * SOS Submission:
 * - Uses auth.currentUser if logged in, otherwise generates "anonymous" userId
 * - Firestore Security Rules should allow:
 *   - Any user to write to /sos_alerts (public submission)
 *   - Only admins to read/update/delete
 * 
 * Admin Dashboard:
 * - Checks localStorage.userRole === 'admin'
 * - Redirects to admin-login.html if not authenticated
 * - Firestore rules should verify admin role on reads/writes
 * 
 * NOTIFICATIONS
 * =============
 * 
 * When new alert created:
 * 1. Admin dashboard listener detects change.type === 'added'
 * 2. notifyNewAlert() triggered
 * 3. Calls window.addNotification() to display in notification panel
 * 4. If browser supports Notification API, sends desktop notification
 * 
 * Example notification text:
 * "🚨 New SOS from Rahul: Flood at Chennai [13.08, 80.27]"
 * 
 * IMPLEMENTATION CHECKLIST
 * ========================
 * 
 * ✅ firebase-config.js updated with getFirestore()
 * ✅ sos-firebase.js created with storeSOSAlert() and listener functions
 * ✅ sos.js updated to import storeSOSAlert and use Firestore
 * ✅ sos.html changed sos.js to type="module"
 * ✅ admin-dashboard-firestore.js created with real-time listener
 * ✅ admin-dashboard.html updated to import and use Firestore listener
 * ✅ Notification area and function stubs already exist (addNotification)
 * 
 * TESTING STEPS
 * =============
 * 
 * 1. Open admin-login.html → login with test admin account
 * 2. This sets localStorage.userRole = 'admin'
 * 3. Open admin-dashboard.html → should load and set up Firestore listener
 * 4. Open sos.html in another tab/window
 * 5. Fill SOS form → submit
 * 6. Check browser console for "✅ SOS stored to Firestore: [ID]"
 * 7. Admin dashboard should update in real-time (new alert appears at top)
 * 8. Admin dashboard notifications panel should show "🚨 New SOS from..."
 * 9. Admin clicks "Accept" → alert status changes to "Accepted" (yellow)
 * 10. Admin clicks "Rescued" → alert status changes to "Rescued" (green)
 * 11. Admin clicks "Delete" → alert removed from dashboard and Firestore
 * 
 * FIRESTORE SECURITY RULES TEMPLATE
 * ==================================
 * 
 * rules_version = '2';
 * service cloud.firestore {
 *   match /databases/{database}/documents {
 *     // Allow anyone to submit SOS
 *     match /sos_alerts/{document=**} {
 *       allow create: if true;
 *       allow read, update, delete: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
 *     }
 *     
 *     // Admin role management (optional)
 *     match /users/{uid} {
 *       allow read: if request.auth.uid == uid;
 *       allow write: if false; // Set admin role manually in console
 *     }
 *   }
 * }
 * 
 * TROUBLESHOOTING
 * ===============
 * 
 * Q: Alerts not appearing in admin dashboard?
 * A: Check browser console for Firestore errors. Verify Firebase config is correct.
 *    Ensure admin user is logged in (check localStorage.userRole).
 *    Check Firestore Security Rules allow admin read/write.
 * 
 * Q: SOS form submit fails?
 * A: Check browser console for errors. Verify sos.js imports are correct.
 *    Ensure firebase-config.js is accessible. Check Firestore Rules allow create.
 * 
 * Q: Notifications not showing?
 * A: Ensure window.addNotification is defined (it is in admin-dashboard.html).
 *    Check browser console for errors. Desktop notifications need permission grant.
 * 
 * Q: Real-time updates not working?
 * A: Verify Firestore collection name is "sos_alerts" (case-sensitive).
 *    Check onSnapshot listener is active (console log in listenToSOSAlerts).
 *    Ensure Firestore Rules allow read for admin.
 * 
 * FUTURE ENHANCEMENTS
 * ====================
 * 
 * - Add media upload to Firebase Storage
 * - Geolocation reverse geocoding for address
 * - SMS/Email notifications to volunteers
 * - Reassignment of alerts between volunteers
 * - Alert history and analytics
 * - Map clustering for multiple alerts
 * - Audio/video call integration
 * 
 */

// Example usage (in console or another script):
// 
// import { storeSOSAlert } from './frontend/script/sos-firebase.js';
// 
// // Submit alert
// const result = await storeSOSAlert({
//   name: 'Rahul',
//   phone: '9999999999',
//   disasterType: 'Flood',
//   location: '13.0827, 80.2707',
//   latitude: 13.0827,
//   longitude: 80.2707,
//   description: 'Water flooding my area'
// });
// console.log('Alert ID:', result.id);
//

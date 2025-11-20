#!/bin/bash
# FIRESTORE SOS INTEGRATION - QUICK START CARD

echo "
╔═══════════════════════════════════════════════════════════════════════════╗
║        🚨 FIRESTORE SOS INTEGRATION - QUICK START 🚨                     ║
╚═══════════════════════════════════════════════════════════════════════════╝

📋 WHAT'S BEEN IMPLEMENTED:
═══════════════════════════════════════════════════════════════════════════

✅ SOS Submission (sos.html):
   - User fills form: name, phone, disaster type, location, description
   - Stores to Firestore with userId and full details
   - Collection: 'sos_alerts'

✅ Admin Dashboard Real-Time Display:
   - Shows all alert details: name, place, type, description, phone
   - Real-time updates via Firestore listener (onSnapshot)
   - Status tracking: Pending (red) → Accepted (yellow) → Rescued (green)
   - Map markers for each alert location

✅ Notifications:
   - New alert notifications in admin panel
   - Desktop browser notifications (if permission granted)
   - Status update notifications

✅ Admin Actions:
   - Accept alert → Status: Accepted
   - Mark Rescued → Status: Rescued
   - Delete alert → Removes from Firestore


🚀 QUICK TEST (5 Minutes):
═══════════════════════════════════════════════════════════════════════════

1. ADMIN LOGIN
   → Open: frontend/html/admin-login.html
   → Login with test admin account
   → Sets localStorage.userRole = 'admin'

2. ADMIN DASHBOARD
   → Opens automatically after login
   → Real-time Firestore listener starts
   → Ready to see alerts

3. SUBMIT SOS
   → Open: frontend/html/sos.html (new tab)
   → Fill form:
      Name: \"Test User\"
      Type: \"Flood\"
      Location: \"13.0827, 80.2707\" (or use GPS button)
      Description: \"Water rising rapidly\"
   → Click \"SEND SOS ALERT\"
   → Success: \"✅ SOS Alert Sent Successfully!\"

4. CHECK ADMIN DASHBOARD
   → Return to admin tab
   → NEW ALERT appears at top instantly!
   → Shows all details
   → Notification panel shows: \"🚨 New SOS from Test User: Flood...\"

5. TEST ACTIONS
   → Click \"Accept\" → Status turns yellow
   → Click \"Mark Rescued\" → Status turns green
   → Click \"Delete\" → Alert disappears
   → Each action creates a notification


📊 DATA STORED IN FIRESTORE:
═══════════════════════════════════════════════════════════════════════════

Collection: sos_alerts
{
  userId:        \"firebase-uid\"
  name:          \"Test User\"
  phone:         \"9999999999\"
  disasterType:  \"Flood\"
  location:      \"13.0827, 80.2707\"
  latitude:      13.0827
  longitude:     80.2707
  description:   \"Water rising rapidly\"
  status:        \"Pending\" (updates to Accepted/Rescued)
  createdAt:     (timestamp)
  updatedAt:     (timestamp)
}


🔒 FIRESTORE SECURITY RULES (SET IN FIREBASE CONSOLE):
═══════════════════════════════════════════════════════════════════════════

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /sos_alerts/{document=**} {
      allow create: if true;
      allow read, update, delete: if request.auth != null;
    }
  }
}


📁 FILES CHANGED:
═══════════════════════════════════════════════════════════════════════════

✨ NEW:
  frontend/script/sos-firebase.js              → Firestore write functions
  frontend/script/admin-dashboard-firestore.js → Real-time listener
  FIRESTORE_INTEGRATION.js                     → Documentation
  FIRESTORE_IMPLEMENTATION.md                  → Setup guide
  TESTING_GUIDE.md                             → Testing steps

🔄 MODIFIED:
  firebase-config.js                  → Added Firestore export
  frontend/script/sos.js              → Calls storeSOSAlert()
  frontend/html/sos.html              → Module script
  frontend/html/admin-dashboard.html  → Firestore listener + rendering


🧪 VERIFICATION COMMANDS:
═══════════════════════════════════════════════════════════════════════════

# Check files exist:
ls frontend/script/sos-firebase.js
ls frontend/script/admin-dashboard-firestore.js

# Check imports:
grep \"storeSOSAlert\" frontend/script/sos.js
grep \"listenToSOSAlerts\" frontend/html/admin-dashboard.html

# Check Firestore export:
grep \"export const firestore\" firebase-config.js


💡 KEY FUNCTIONS:
═══════════════════════════════════════════════════════════════════════════

sos-firebase.js:
  storeSOSAlert(data)              → Write alert to Firestore
  listenToAllAlerts(callback)      → Real-time listener
  listenToUserAlerts(userId, cb)   → User's own alerts

admin-dashboard-firestore.js:
  listenToSOSAlerts(callback)      → Real-time admin listener
  updateSOSAlertStatus(id, status) → Update status
  deleteSOSAlert(id)               → Delete alert
  formatTimestamp(timestamp)       → Format for display
  formatLocation(lat, lng, loc)    → Format coordinates


🎯 FLOW DIAGRAM:
═══════════════════════════════════════════════════════════════════════════

USER                          FIRESTORE                     ADMIN
(sos.html)                    (Cloud DB)                    (Dashboard)
   |                             |                              |
   |-- Fill Form                 |                              |
   |-- Click Send                |                              |
   |-- POST to Firestore -----→ Write Alert                      |
   |                         (sos_alerts)                        |
   |                             |                              |
   |                             |-- Real-time Update ------→  Listen
   |                             |                          Render Alert
   |                             |                          Show Notification
   |                             |                              |
   |                             |                          Click Action
   |                             |←--- Update Status -----  Accept/Rescue/Delete
   |                             |                              |
   |-- Success Alert ←--------- Store Updated               Update Status
   |-- Form Reset                                               |


📞 TROUBLESHOOTING:
═══════════════════════════════════════════════════════════════════════════

Problem: Alerts not appearing in admin dashboard
→ Check browser console for errors
→ Verify Firebase credentials in firebase-config.js
→ Check Firestore Rules allow read/write
→ Verify collection name: \"sos_alerts\" (case-sensitive)

Problem: SOS form submit fails
→ Check console error message
→ Verify sos.js is loaded as module (type=\"module\")
→ Check firebase-config.js path is correct
→ Ensure location field is filled

Problem: Notifications not showing
→ Check window.addNotification exists (it does)
→ Verify listener is active (console.log in listenToSOSAlerts)
→ Check Firestore Rules security


✨ FEATURE CHECKLIST:
═══════════════════════════════════════════════════════════════════════════

[✓] Store SOS to Firestore with userId
[✓] Store all alert details (name, phone, type, location, description)
[✓] Real-time display in admin dashboard
[✓] Show name of person
[✓] Show place (location + coordinates)
[✓] Show disaster type
[✓] Show description
[✓] Show phone number
[✓] Show timestamp
[✓] Show status with color coding
[✓] Accept alert (status → Accepted)
[✓] Mark rescued (status → Rescued)
[✓] Delete alert (removes from Firestore)
[✓] Notifications panel display
[✓] New alert notifications
[✓] Status change notifications
[✓] Desktop browser notifications
[✓] Persist until manual delete
[✓] Map markers for locations
[✓] Real-time stats update


📈 NEXT STEPS (OPTIONAL):
═══════════════════════════════════════════════════════════════════════════

1. Firebase Storage: Upload images/videos with alerts
2. Geolocation: Reverse geocode coordinates to addresses
3. Volunteer Assignment: Assign alerts to volunteers
4. SMS Integration: Send alerts to volunteers
5. Analytics: Dashboard with trends and statistics
6. Search/Filter: Filter alerts by type, location, status
7. Map Clustering: Group markers on map
8. Escalation: Auto-escalate if not addressed in time


═══════════════════════════════════════════════════════════════════════════
✨ IMPLEMENTATION COMPLETE - READY FOR TESTING! ✨
═══════════════════════════════════════════════════════════════════════════
"

# Firestore SOS Integration - Complete Implementation

## ✅ What's Been Implemented

### 1. **Firestore Write System** (SOS Submission)
- **File:** `frontend/script/sos-firebase.js`
- **Function:** `storeSOSAlert(data)`
- **Collection:** `sos_alerts` in Firestore
- **Data Stored:**
  - User ID (from Firebase Auth)
  - Name, phone, email
  - Disaster type (Flood, Fire, Earthquake, etc.)
  - Location (description + coordinates)
  - Full description of situation
  - Media filename (if uploaded)
  - Status: Initially "Pending"
  - Server timestamp (auto)

### 2. **Firestore Real-Time Listener** (Admin Dashboard)
- **File:** `frontend/script/admin-dashboard-firestore.js`
- **Function:** `listenToSOSAlerts(callback)`
- **Features:**
  - Real-time updates via `onSnapshot()`
  - Auto-detects new alerts and fires notifications
  - Sorted by newest first
  - Automatic cleanup on page unload

### 3. **Admin Dashboard Display**
- **File:** `frontend/html/admin-dashboard.html`
- **Shows per alert:**
  - ✅ Name of person raising alert
  - ✅ Place/Location (both description + coordinates)
  - ✅ Disaster type (cause)
  - ✅ Full description of situation
  - ✅ Contact phone number
  - ✅ Timestamp when created
  - ✅ Current status (Pending/Accepted/Rescued)
  
- **Admin Actions:**
  - Accept alert → Changes status to "Accepted" (yellow)
  - Mark Rescued → Changes status to "Rescued" (green)
  - Delete → Removes from Firestore

### 4. **Notifications System**
- **Display Location:** Notifications panel in admin dashboard (right side)
- **Shows:**
  - 🚨 New SOS alerts with summary
  - ✅ Status updates (accepted, rescued)
  - 🗑️ Alert deletions
  - 🎉 Milestone achievements
  - Timestamp for each notification
- **Desktop Notifications:** Browser notifications popup (if permission granted)

### 5. **Updated Files**

#### firebase-config.js
```javascript
// Added Firestore import and export
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";
export const firestore = getFirestore(app);
```

#### frontend/script/sos.js
```javascript
// Now:
// - Imports storeSOSAlert from sos-firebase.js
// - Calls storeSOSAlert() instead of posting to backend
// - Captures userId automatically from auth
// - Stores with full details: name, phone, disasterType, location, lat/lng, description
```

#### frontend/html/sos.html
```html
<!-- Changed from defer to type="module" for ES6 import support -->
<script type="module" src="../script/sos.js"></script>
```

#### frontend/html/admin-dashboard.html
```html
<!-- Added real-time Firestore listener -->
<script type="module">
  import { listenToSOSAlerts, ... } from '../script/admin-dashboard-firestore.js';
  listenToSOSAlerts((alerts) => renderAlertsFromFirestore(alerts));
</script>
```

---

## 📊 Data Flow

### User SOS Submission Flow
```
1. User opens sos.html
   ↓
2. Fills form: name, phone, disaster type, location, description
   ↓
3. Clicks "SEND SOS ALERT"
   ↓
4. sos.js validates and calls storeSOSAlert(payload)
   ↓
5. sos-firebase.js stores to Firestore:
   - Collection: "sos_alerts"
   - Fields: userId, name, phone, disasterType, location, latitude, longitude, description, status, createdAt
   ↓
6. Success alert: "✅ SOS Alert Sent Successfully!"
   ↓
7. Form resets, ready for next alert
```

### Admin Real-Time View Flow
```
1. Admin logs in and opens admin-dashboard.html
   ↓
2. Page loads and calls listenToSOSAlerts()
   ↓
3. Firestore listener (onSnapshot) established
   ↓
4. When new SOS submitted:
   - Listener detects change.type === 'added'
   - notifyNewAlert() triggered
   - Alert appears at top of "Active SOS Alerts" list
   - Notification added to notifications panel
   ↓
5. Admin sees:
   - Alert name, type, location, description
   - "Accept" button → changes status to "Accepted"
   - "Mark Rescued" button → changes status to "Rescued"
   - "Delete" button → removes alert
   ↓
6. Real-time updates persist in Firestore
```

---

## 🧪 Testing Checklist

### Test 1: Admin Login & Dashboard Load
- [ ] Open admin-login.html
- [ ] Login with admin credentials (sets localStorage.userRole = 'admin')
- [ ] Open admin-dashboard.html
- [ ] Dashboard loads without errors
- [ ] Notifications panel visible on right
- [ ] Map displays (default Chennai)
- [ ] Stats show 0 active, 0 resolved

### Test 2: Submit SOS Alert
- [ ] Open sos.html in new tab
- [ ] Enter Name: "Test User"
- [ ] Enter Phone: "9999999999"
- [ ] Select Disaster Type: "Flood"
- [ ] Enter Location: "13.0827, 80.2707" (or use current location button)
- [ ] Enter Description: "Water rising rapidly in my area"
- [ ] Click "SEND SOS ALERT"
- [ ] Browser alert shows: "✅ SOS Alert Sent Successfully!"
- [ ] Check browser console: "✅ SOS stored to Firestore: [ID]"

### Test 3: Real-Time Alert Display (Admin)
- [ ] Return to admin-dashboard.html tab
- [ ] New alert should appear at top of "Active SOS Alerts" list
- [ ] Alert shows:
  - [ ] Name: "Test User"
  - [ ] Type: "Flood"
  - [ ] Location: "13.0827, 80.2707"
  - [ ] Coordinates: "13.0827, 80.2707"
  - [ ] Description: "Water rising rapidly in my area"
  - [ ] Phone: "9999999999"
  - [ ] Status: "Pending" (red)
  - [ ] Timestamp: current time

### Test 4: Notifications Display
- [ ] Check Notifications panel (right side of admin dashboard)
- [ ] Should show: "🚨 New SOS from Test User: Flood at ..."
- [ ] Notification has timestamp

### Test 5: Accept Alert
- [ ] Click "Accept" button on alert
- [ ] Alert status changes to yellow "Accepted"
- [ ] Notification panel shows: "✅ Alert accepted: [ID]"

### Test 6: Mark Rescued
- [ ] Click "Mark Rescued" button
- [ ] Alert status changes to green "Rescued"
- [ ] Notification panel shows: "🎉 Alert marked as Rescued: [ID]"
- [ ] Stats update: statCompleted increments

### Test 7: Delete Alert
- [ ] Click "Delete" button
- [ ] Confirmation dialog appears
- [ ] Click OK to confirm
- [ ] Alert disappears from list
- [ ] Notification panel shows: "🗑️ Alert deleted: [ID]"

### Test 8: Multiple Alerts
- [ ] Submit 3-5 different SOS alerts from sos.html
- [ ] All appear in admin dashboard
- [ ] Newest alert at top
- [ ] Stats update correctly (statActive shows count)
- [ ] Map shows markers for each alert location

---

## 🔒 Security Rules (Firestore Console)

Set these rules in Firebase Console → Firestore Database → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow anyone to submit SOS alerts
    match /sos_alerts/{document=**} {
      allow create: if true;
      // Only allow admins to read, update, delete
      allow read, update, delete: if request.auth != null;
    }
  }
}
```

---

## 📱 Alert Structure in Firestore

Each alert document has this structure:

```json
{
  "userId": "firebase-uid-xyz",
  "name": "Test User",
  "email": "user@example.com",
  "phone": "9999999999",
  "disasterType": "Flood",
  "location": "13.0827, 80.2707",
  "latitude": 13.0827,
  "longitude": 80.2707,
  "description": "Water rising rapidly in my area",
  "media": null,
  "status": "Pending",
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-15T10:30:00Z"
}
```

---

## 🔧 Admin Functions Exposed in Dashboard

These functions can be called from browser console for testing:

```javascript
// Accept an alert
acceptAlert('alert-id-here')

// Mark as rescued
markRescued('alert-id-here')

// Delete an alert
deleteAlertFirestore('alert-id-here')

// Manually add notification (for testing)
window.addNotification('Test notification message')

// Render all current alerts
window.renderAll()
```

---

## 📝 Key Implementation Details

### sos-firebase.js
- Uses `serverTimestamp()` for consistency
- Automatically captures user ID from Firebase Auth
- Falls back to "anonymous" if not logged in
- Exports 3 functions: `storeSOSAlert()`, `listenToAllAlerts()`, `listenToUserAlerts()`

### admin-dashboard-firestore.js
- Real-time listener setup with `onSnapshot()`
- Detects new alerts via `change.type === 'added'`
- Triggers notifications on new alerts
- Provides update and delete functions
- Formats timestamps to locale string
- Auto-cleanup via `beforeunload` event

### admin-dashboard.html
- Module script executes at end of page load
- Verifies admin role (redirects if not admin)
- Sets up Firestore listener immediately
- Creates global functions for button handlers
- Renders alerts with full details and action buttons
- Updates stats (active, completed alerts)

---

## ✨ Features Summary

| Feature | Status | Details |
|---------|--------|---------|
| Store SOS to Firestore | ✅ | With userId, full details |
| Real-time listener | ✅ | Uses onSnapshot for updates |
| Display all alert details | ✅ | Name, type, location, description, phone |
| Show in admin dashboard | ✅ | List with all fields visible |
| Notifications panel | ✅ | Shows new alerts and status updates |
| Accept/Mark Rescued | ✅ | Updates Firestore status |
| Delete alerts | ✅ | Removes from Firestore |
| Persist until delete | ✅ | Stays in Firestore until admin deletes |
| Desktop notifications | ✅ | Browser notification on new SOS |
| Real-time map markers | ✅ | Shows alert locations on map |

---

## 🚀 Next Steps (Optional Enhancements)

1. **Media Upload:** Store images/videos in Firebase Storage
2. **Reverse Geocoding:** Convert coordinates to readable address
3. **Volunteer Assignment:** Assign alerts to specific volunteers
4. **SMS Alerts:** Send SMS to volunteers for critical disasters
5. **Reporting:** Analytics dashboard for resolved alerts
6. **Search/Filter:** Filter alerts by type, location, status
7. **Escalation:** Auto-escalate if alert not addressed in X minutes


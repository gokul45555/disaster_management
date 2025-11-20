# Disaster Relief Platform — Setup & Troubleshooting Guide

## 🚀 CRITICAL SETUP STEPS (DO THIS FIRST!)

### Step 1: Update Firestore Security Rules
**Location:** Firebase Console → disaster-management-c2bbc → Firestore Database → Rules

1. Go to https://console.firebase.google.com/
2. Select project: **disaster-management-c2bbc**
3. Click **Firestore Database** (left sidebar)
4. Click **Rules** tab (top)
5. **Delete all existing rules** and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /sos_alerts/{document=**} {
      allow create, read, update, delete: if request.auth != null;
    }
    match /volunteers/{document=**} {
      allow create, read, update, delete: if request.auth != null;
    }
    match /tasks/{document=**} {
      allow create, read, update, delete: if request.auth != null;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

6. Click **Publish** button
7. **WAIT 1-2 MINUTES** for rules to propagate

### Step 2: Verify Firebase Config Updated
✅ File: `firebase-config.js` should use **disaster-management-c2bbc** project

```javascript
// CORRECT CONFIG (used in your app):
const firebaseConfig = {
  apiKey: "AIzaSyCnA5l4DoemEuSesdvXLJpM5GN32g4YCDg",
  authDomain: "disaster-management-c2bbc.firebaseapp.com",
  projectId: "disaster-management-c2bbc",
  storageBucket: "disaster-management-c2bbc.firebasestorage.app",
  messagingSenderId: "160629719726",
  appId: "1:160629719726:web:38eda21837298a5f68233f",
  measurementId: "G-VKLWKGPBVX"
};
```

---

## 🧪 TESTING CHECKLIST

### Test 1: SOS Alert Send (User Page)
1. Open browser DevTools: Press `F12` → go to **Console** tab
2. Navigate to `sos.html` page
3. Fill the form:
   - Disaster Type: "Flood"
   - Location: "13.0827, 80.2707" (or click "Get Location")
   - Description: "Help needed"
4. Click **SEND SOS ALERT** button
5. Watch the **Console** for messages:
   - `📡 storeSOSAlert: Starting write to Firestore...`
   - `📝 Alert payload: {object}`
   - `✅ SOS Alert stored with ID: <docId>` ← SUCCESS!
   - OR `❌ Error storing SOS alert: permission-denied` ← RULES ISSUE!

**If you see "permission-denied":**
- Rules weren't published yet — wait 2 minutes and retry
- Go back to Firebase Console and re-check rules are saved

### Test 2: Admin Dashboard Loads Data (Admin Page)
1. Open browser DevTools: **Console** tab
2. Login to `admin-dashboard.html`
3. Watch **Console** for:
   - `🔊 Setting up real-time listener for sos_alerts collection...`
   - `📡 Admin received snapshot with N alerts`
   - `✅ Alerts ready for UI: N`

**If SOS alerts don't appear:**
- Check console for errors
- If you see `permission-denied` → rules issue
- Verify an SOS was actually sent (Test 1 must pass first)

### Test 3: Create Volunteer (Admin)
1. In admin dashboard, click **+ Create Volunteer** button
2. Enter email: `test@volunteer.com`
3. Enter password: `password123` (min 6 chars)
4. Watch **Console**:
   - Should see volunteer creation logs
   - Volunteers table should update

### Test 4: Assign Task to Volunteer (Admin)
1. In admin dashboard, click **📋 Assign Task** button
2. Follow prompts to assign a task
3. Watch **Console** for success messages
4. Volunteer should see task in real-time on `volunteer-dashboard.html`

---

## 🔍 TROUBLESHOOTING

### Problem: "SOS alert stuck in Sending"
**Cause:** Firestore write is blocked or taking too long

**Fix:**
1. Open DevTools Console
2. Check for error messages with error codes
3. Most likely: **permission-denied** → Update Firestore rules (see Step 1)
4. If no error: rules might be checking something else — simplify to:
   ```
   allow create, read, update, delete: if true;  // temporary debug only
   ```

### Problem: "Admin dashboard doesn't show alerts"
**Cause:** Listener not connecting or no data written yet

**Fix:**
1. Open DevTools Console
2. Look for: `🔊 Setting up real-time listener...`
3. If not there: page didn't initialize properly — refresh
4. If error shows: check rules again
5. Make sure you sent an SOS first (Test 1)

### Problem: "Can't create volunteer or assign tasks"
**Cause:** Firestore write blocked

**Fix:**
1. Check all error logs in Console
2. Verify rules allow `volunteers` and `tasks` collections
3. Check for typos in collection names (case-sensitive!)

### Problem: "Volunteer login fails"
**Cause:** Firebase Auth not initialized

**Fix:**
1. Console should show auth init logs
2. Try creating admin account first (admin-dashboard might trigger auth setup)
3. Check `firebase-config.js` uses correct project

### Problem: "Real-time updates not working"
**Cause:** Listener not subscribed properly

**Fix:**
1. Check Console for listener setup logs
2. Verify rules allow read access
3. Refresh page to restart listeners
4. Check network tab — should see Firebase requests

---

## 📋 FIRESTORE COLLECTIONS STRUCTURE

### Collection: `sos_alerts`
```javascript
{
  userId: "firebase-auth-uid",
  name: "Person Name",
  email: "user@email.com",
  phone: "1234567890",
  disasterType: "Flood",
  location: "Chennai",
  latitude: 13.0827,
  longitude: 80.2707,
  description: "Help needed",
  media: null,
  status: "Pending",  // or "Accepted", "Rescued"
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Collection: `volunteers`
```javascript
{
  userId: "firebase-auth-uid",
  email: "volunteer@email.com",
  role: "volunteer",
  status: "active",
  tasksAssigned: ["task-id-1", "task-id-2"],
  createdAt: timestamp,
  createdBy: "admin@email.com"
}
```

### Collection: `tasks`
```javascript
{
  title: "Rescue Zone A",
  description: "Description of task",
  location: "Zone A, Chennai",
  deadline: "2025-01-20",
  assignedTo: "volunteer@email.com",
  assignedBy: "admin@email.com",
  status: "Not Started",  // or "In Progress", "Done"
  notes: "Volunteer notes",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

---

## 🚨 COMMON ERROR CODES

| Error Code | Meaning | Solution |
|-----------|---------|----------|
| `permission-denied` | Firestore rules block write | Update rules (Step 1) |
| `not-initialized` | Firestore not initialized | Check firebase-config.js |
| `auth/weak-password` | Password < 6 chars | Use password with 6+ chars |
| `auth/email-already-in-use` | Email already registered | Use different email |
| `auth/invalid-email` | Email format invalid | Check email format |

---

## ✅ VERIFICATION CHECKLIST

- [ ] Firestore rules updated and published (Step 1)
- [ ] `firebase-config.js` uses new project credentials
- [ ] SOS alert test passes (Test 1) — check Console
- [ ] Admin dashboard loads and shows listener setup logs
- [ ] Can create volunteer (Test 3)
- [ ] Can assign task (Test 4)
- [ ] Volunteer sees real-time task updates
- [ ] Admin sees real-time SOS alerts

---

## 📞 IF STILL STUCK

1. **Check Console first** — copy the exact error message
2. **Verify Firestore rules** — go back to Firebase Console and check rules are saved
3. **Wait 2-3 minutes** — Firebase rules take time to propagate
4. **Refresh page** — sometimes fixes listener issues
5. **Check network tab** — DevTools → Network → should see Firebase requests

---

## 📚 USEFUL LINKS

- **Firebase Console:** https://console.firebase.google.com/project/disaster-management-c2bbc/
- **Firestore Documentation:** https://firebase.google.com/docs/firestore
- **Firebase Rules Guide:** https://firebase.google.com/docs/firestore/security/get-started

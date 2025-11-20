============================================================
FIRESTORE DIAGNOSIS & FIX GUIDE
============================================================

PROBLEM SUMMARY:
- SOS alerts stuck in "Sending" state (Firestore write failing silently)
- Admin dashboard doesn't load volunteers/tasks (Firestore reads blocked)
- CRUD operations not working

ROOT CAUSE:
- Firestore Security Rules are likely blocking all reads/writes (default: deny all)
- Missing error handling to show what's actually failing

============================================================
QUICK FIX (DO THIS FIRST):
============================================================

1. OPEN BROWSER DEVTOOLS (F12 or Ctrl+Shift+I)
2. GO TO CONSOLE TAB
3. TRY TO SEND SOS ALERT
4. LOOK FOR ERRORS in console (red text)

Expected error if rules are the problem:
❌ Firestore listener error: permission-denied

============================================================
STEP 1: UPDATE FIRESTORE SECURITY RULES
============================================================

1. Open: https://console.firebase.google.com/project/disaster-sem3/firestore/rules

2. You should see current rules (probably very restrictive)

3. DELETE ALL EXISTING RULES

4. COPY & PASTE these rules:

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /sos_alerts/{document=**} {
      allow read, write: if request.auth != null || true;
    }
    match /volunteers/{document=**} {
      allow read, write: if request.auth != null;
    }
    match /tasks/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}

5. CLICK "PUBLISH" BUTTON

6. Wait 1-2 seconds for rules to deploy

============================================================
STEP 2: TEST IN BROWSER
============================================================

After publishing rules, go back to your app and:

1. REFRESH the browser (Ctrl+F5 or Cmd+Shift+R)
2. OPEN DEVTOOLS CONSOLE (F12)
3. Try to send SOS alert
4. You should see in console:
   📡 storeSOSAlert: Starting write to Firestore...
   📝 Alert payload: { ... }
   ✅ SOS Alert stored with ID: <docId>

5. Admin dashboard should load and show:
   👥 Fetching volunteers...
   ✅ Volunteers loaded
   📝 Fetching tasks...
   ✅ Tasks loaded

============================================================
STEP 3: IF STILL NOT WORKING
============================================================

Check the error message in console:

Error: Permission denied
  → Rules are still blocking. Verify you published correctly.

Error: Firestore not initialized
  → firebase-config.js is not loading. Check:
     - Is firebase-config.js in project root?
     - Is apiKey correct in firebase-config.js?
     - Try hard-refresh browser (Ctrl+Shift+R)

Error: Form elements missing
  → sos.html form structure changed. Verify:
     - <form id="sosForm"> exists
     - Input IDs match: disasterType, location, description, name, phone, media

No error, but data not appearing
  → Firestore write succeeded but listener not showing data
     - Refresh admin dashboard page
     - Check Firestore console (https://console.firebase.google.com) and verify documents exist

============================================================
STEP 4: VERIFY DATA IN FIRESTORE
============================================================

To manually check if data is being stored:

1. Open: https://console.firebase.google.com/project/disaster-sem3/firestore/data
2. You should see 3 collections:
   - sos_alerts (SOS from users)
   - volunteers (created by admin)
   - tasks (assigned by admin)
3. Expand each and verify documents exist

============================================================
TESTING WORKFLOW:
============================================================

Once rules are published:

TEST 1: Send SOS Alert
  1. Go to http://localhost:5500/frontend/html/sos.html
  2. Fill form (type, location, description)
  3. Click "SEND SOS ALERT"
  4. Check console for ✅ success message
  5. Verify document appears in Firestore console

TEST 2: Login as Admin & See Alert
  1. Go to http://localhost:5500/frontend/html/admin-login.html
  2. Enter any email/password (will auto-register on first login)
  3. Check console: should show "Admin dashboard initialized"
  4. You should see the SOS alert in "Active SOS Alerts" table

TEST 3: Assign Task to Volunteer
  1. In admin dashboard, click "Assign" on an alert
  2. Follow prompts to create/select volunteer
  3. Check console for: 📋 Task assigned: ...
  4. Verify task appears in "Active Tasks" table

TEST 4: Volunteer Login & See Task
  1. Note the volunteer email from TEST 3
  2. Go to http://localhost:5500/frontend/html/volunteer-login.html
  3. Enter that email + password (same one used in TEST 3)
  4. Check console: should show "Volunteer dashboard initialized"
  5. You should see the assigned task

============================================================
COMMON ISSUES & FIXES:
============================================================

Issue: "Failed to send SOS. Please try again."
Fix: Check console for error. Likely permission-denied. Verify rules published.

Issue: Admin dashboard blank or won't load data
Fix: Check console for "Error fetching volunteers" / "permission-denied"
     Ensure rules are published and include "volunteers" collection

Issue: Can't login (admin or volunteer)
Fix: Check firebase-config.js - apiKey must match your Firebase project
     Try hard-refresh (Ctrl+Shift+R) to clear cache

Issue: Task appears in admin but not in volunteer dashboard
Fix: Volunteer must be logged in as the email the task was assigned to
     Check volunteer-dashboard console for "Real-time listener error"

============================================================
IF YOU'RE STILL STUCK:
============================================================

1. Take a screenshot of console errors
2. Share these details:
   - Exact error message from console
   - URL where error occurs
   - Steps to reproduce
3. Verify Firestore rules page shows your new rules (not old ones)
4. Check if apiKey in firebase-config.js matches your Firebase project

============================================================

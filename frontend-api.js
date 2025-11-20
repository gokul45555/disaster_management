// frontend-api.js — lightweight client helper to sync frontend with backend
// Determines API base depending on how the frontend is served.
const API_BASE = (window.location.protocol === 'file:') ? 'http://localhost:4000' : '';

let _seenAlertIds = new Set();
let _seenVolIds = new Set();

async function fetchAlerts() {
  if (!API_BASE) return []; // no backend API configured — skip polling
  const res = await fetch(`${API_BASE}/api/alerts`);
  if (!res.ok) throw new Error('Failed to fetch alerts');
  return res.json();
}

async function fetchVolunteers() {
  if (!API_BASE) return [];
  const res = await fetch(`${API_BASE}/api/volunteers`);
  if (!res.ok) throw new Error('Failed to fetch volunteers');
  return res.json();
}

async function postAlert(payload) {
  if (!API_BASE) throw new Error('No backend API configured');
  const res = await fetch(`${API_BASE}/api/alerts`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to post alert');
  return res.json();
}

async function loadInitialData() {
  try {
    const alerts = await fetchAlerts();
    if (Array.isArray(alerts)) {
      alerts.reverse(); // oldest first when adding to in-memory store
      alerts.forEach(a => {
        _seenAlertIds.add(String(a.id));
        if (window.addAlert) {
          window.addAlert({ id: String(a.id), name: a.name, message: a.message, latitude: a.latitude, longitude: a.longitude, status: a.status, timestamp: a.created_at });
        }
      });
    }

    const vols = await fetchVolunteers();
    if (Array.isArray(vols)) {
      vols.forEach(v => {
        _seenVolIds.add(String(v.id));
        if (window.addVolunteer) {
          window.addVolunteer({ id: String(v.id), name: v.name, phone: v.phone, status: v.status });
        }
      });
    }

  } catch (err) {
    console.warn('frontend-api loadInitialData error:', err.message);
  }
}

// Poll for new data and notify the admin UI
async function pollLoop(intervalMs = 8000) {
  setInterval(async () => {
    try {
      const alerts = await fetchAlerts();
      for (const a of alerts) {
        const sid = String(a.id);
        if (!_seenAlertIds.has(sid)) {
          _seenAlertIds.add(sid);
          if (window.addAlert) window.addAlert({ id: sid, name: a.name, message: a.message, latitude: a.latitude, longitude: a.longitude, status: a.status, timestamp: a.created_at });
          if (window.addNotification) window.addNotification(`New alert: ${a.message}`);
        }
      }

      const vols = await fetchVolunteers();
      for (const v of vols) {
        const vid = String(v.id);
        if (!_seenVolIds.has(vid)) {
          _seenVolIds.add(vid);
          if (window.addVolunteer) window.addVolunteer({ id: vid, name: v.name, phone: v.phone, status: v.status });
        }
      }

    } catch (err) {
      // silent
    }
  }, intervalMs);
}

// Expose helpers on window for manual calls
window._api = { fetchAlerts, fetchVolunteers, postAlert, loadInitialData, pollLoop };

// Auto-run when loaded after main UI
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  // defer a little to allow page scripts to register their APIs
  setTimeout(() => { loadInitialData(); pollLoop(); }, 300);
} else {
  document.addEventListener('DOMContentLoaded', ()=>{ setTimeout(()=>{ loadInitialData(); pollLoop(); }, 300); });
}

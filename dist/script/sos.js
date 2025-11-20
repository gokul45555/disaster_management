// Import Firestore utilities
import { storeSOSAlert } from './sos-firebase.js';
import { auth } from '../../firebase-config.js';

// Wrap all wiring in DOMContentLoaded so elements exist and errors are easier to catch
document.addEventListener('DOMContentLoaded', () => {
  try {
    // 🌐 Language Toggle (safe guard)
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
      langToggle.addEventListener('click', () => {
        document.querySelectorAll('#title-en, #form-title-en, #send-en').forEach(el => el.classList.toggle('hidden'));
        document.querySelectorAll('#title-ta, #form-title-ta, #send-ta').forEach(el => el.classList.toggle('hidden'));
      });
    }

    // 🗺️ Leaflet Map (initialize only if map container exists)
    let map, marker;
    if (document.getElementById('map')) {
      map = L.map('map').setView([13.0827, 80.2707], 10);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
    }

    // 📍 Get Current Location (guard element)
    const getLocationBtn = document.getElementById('getLocation');
    if (getLocationBtn) {
      getLocationBtn.addEventListener('click', () => {
        if (!navigator.geolocation) return alert('Geolocation not supported.');
        navigator.geolocation.getCurrentPosition((pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const locInput = document.getElementById('location');
          if (locInput) locInput.value = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
          if (map) {
            if (marker) map.removeLayer(marker);
            marker = L.marker([lat, lon]).addTo(map).bindPopup('📍 Your Location').openPopup();
            map.setView([lat, lon], 14);
          }
        }, () => alert('Unable to access location.'));
      });
    }

    // 🚨 SOS Form Submit — store to Firestore with user ID
    const sosForm = document.getElementById('sosForm');
    if (sosForm) {
      sosForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = document.querySelector('#send-en') || sosForm.querySelector('button[type=submit]');
        try {
          const typeEl = document.getElementById('disasterType');
          const locationEl = document.getElementById('location');
          const descEl = document.getElementById('description');
          if (!typeEl || !locationEl || !descEl) throw new Error('Form elements missing');

          const type = typeEl.value;
          const location = locationEl.value;
          const desc = descEl.value;
          const name = (document.getElementById('name')?.value) || '';
          const phone = (document.getElementById('phone')?.value) || '';
          const mediaFile = document.getElementById('media')?.files?.[0] || null;

          if (!type || !location || !desc) {
            alert('⚠️ Please fill all required fields.');
            return;
          }

          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
          }

          // Parse latitude and longitude from location string
          let lat = null, lng = null;
          const parts = String(location).split(',').map(s => s.trim());
          if (parts.length >= 2 && !isNaN(parseFloat(parts[0])) && !isNaN(parseFloat(parts[1]))) {
            lat = parseFloat(parts[0]);
            lng = parseFloat(parts[1]);
          }

          // Prepare alert payload
          const alertPayload = {
            name: name,
            phone: phone,
            disasterType: type,
            location: location,
            latitude: lat,
            longitude: lng,
            description: desc,
            media: mediaFile ? mediaFile.name : null,
          };

          // Store to Firestore with user ID
          const result = await storeSOSAlert(alertPayload);
          console.log('✅ SOS stored to Firestore:', result?.id);
          alert('✅ SOS Alert Sent Successfully! / எஸ்.ஓ.எஸ் அனுப்பப்பட்டது!');
          sosForm.reset();
        } catch (err) {
          console.error('❌ Failed to store SOS alert:', err);
          alert('❌ Failed to send SOS. Please try again. / எஸ்.ஓ.எஸ் அனுப்பமுடியவில்லை.');
        } finally {
          if (sosForm) {
            const btn = document.querySelector('#send-en') || sosForm.querySelector('button[type=submit]');
            if (btn) { btn.disabled = false; btn.textContent = btn.getAttribute('data-label') || '🚨 SEND SOS ALERT'; }
          }
        }
      });
    }
  } catch (err) {
    console.error('sos.js init error:', err);
  }
});

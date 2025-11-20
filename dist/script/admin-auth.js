// admin-auth.js — handles admin login/register via Firebase Auth (email/password)
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js';
import { auth } from '../../firebase-config.js';

const form = document.getElementById('adminLoginForm');
if (!form) {
  console.warn('admin-auth: login form not found');
} else {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;

    try {
      // Try sign-in first
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      console.log('Signed in as', userCred.user.email);
      localStorage.setItem('userRole','admin');
      // Redirect to admin dashboard (frontend path)
      window.location.href = './admin-dashboard.html';
    } catch (signInErr) {
      console.log('Sign-in failed, attempting registration', signInErr.message);
      try {
        const create = await createUserWithEmailAndPassword(auth, email, password);
        console.log('Registered admin:', create.user.email);
        localStorage.setItem('userRole','admin');
        window.location.href = './admin-dashboard.html';
      } catch (createErr) {
        alert('Auth error: ' + (createErr.message || createErr));
      }
    }
  });
}

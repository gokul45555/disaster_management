// firebase-config.js — Disaster Management Firebase Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// Firebase Configuration (Disaster Management Project)
const firebaseConfig = {
  apiKey: "AIzaSyCnA5l4DoemEuSesdvXLJpM5GN32g4YCDg",
  authDomain: "disaster-management-c2bbc.firebaseapp.com",
  projectId: "disaster-management-c2bbc",
  storageBucket: "disaster-management-c2bbc.firebasestorage.app",
  messagingSenderId: "160629719726",
  appId: "1:160629719726:web:38eda21837298a5f68233f",
  measurementId: "G-VKLWKGPBVX"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const firestore = getFirestore(app);

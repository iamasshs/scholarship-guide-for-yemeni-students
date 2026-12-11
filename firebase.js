// =========================
//  Firebase — shared config
//  (used by script.js and dashboard/dashboard.js)
// =========================

// Local copy of Firebase 12.1.0 (app + Firestore Lite), so the site
// does not depend on loading Firebase from Google's CDN.
import {
    initializeApp,
    getFirestore,
    doc,
    getDoc,
    updateDoc,
    increment
} from "./vendor/firebase-lite.js";

// Re-exported so the other files only import from firebase.js
export { getDoc, updateDoc, increment };

// This config is public by design. Real protection = Firestore Rules.
const firebaseConfig = {
    apiKey: "AIzaSyDlyU5rK4CdbevgEr6lrhoUCbHjFHoySBM",
    authDomain: "scholarshipguideforyemstudents.firebaseapp.com",
    projectId: "scholarshipguideforyemstudents",
    storageBucket: "scholarshipguideforyemstudents.firebasestorage.app",
    messagingSenderId: "369050177036",
    appId: "1:369050177036:web:4cf390f42e1565a230e829",
    measurementId: "G-TWXRG5KCJC"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

// The single document that stores all counters
export const guideRef = doc(db, "guides", "guide-1");
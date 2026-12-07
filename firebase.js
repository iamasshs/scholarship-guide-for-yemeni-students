// =========================
//  Firebase — shared config
//  (used by script.js and dashboard/dashboard.js)
// =========================

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";

import {
    getFirestore,
    doc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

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
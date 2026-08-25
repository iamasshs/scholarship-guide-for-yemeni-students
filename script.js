import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";

import {
    getFirestore,
    doc,
    getDoc,
    updateDoc,
    increment
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


// For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyDlyU5rK4CdbevgEr6lrhoUCbHjFHoySBM",
    authDomain: "scholarshipguideforyemstudents.firebaseapp.com",
    projectId: "scholarshipguideforyemstudents",
    storageBucket: "scholarshipguideforyemstudents.firebasestorage.app",
    messagingSenderId: "369050177036",
    appId: "1:369050177036:web:4cf390f42e1565a230e829",
    measurementId: "G-TWXRG5KCJC"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


// Elements
const benefitedButton =
    document.getElementById("benefitedButton");

const benefitedCount =
    document.getElementById("benefitedCount");

const buttonText =
    document.getElementById("buttonText");

const buttonIcon =
    document.getElementById("buttonIcon");

const successMessage =
    document.getElementById("successMessage");

// Firestore document
const guideRef = doc(db, "guides", "guide-1");


// Local storage
const benefitedStorageKey = "student_guide_benefited";


// Load current count
async function loadBenefitedCount() {

    try {

        const guideSnapshot = await getDoc(guideRef);

        if (guideSnapshot.exists()) {

            const data = guideSnapshot.data();

            benefitedCount.textContent =
                data.beneficiaries || 0;
        }

    } catch (error) {

        console.error("Error loading count:", error);

    }
}


// Check if this browser already clicked
const alreadyBenefited =
    localStorage.getItem(benefitedStorageKey);

if (alreadyBenefited === "true") {

    benefitedButton.disabled = true;

    buttonText.textContent =
        "تم تسجيل استفادتك";

    buttonIcon.textContent =
        "✓";

    successMessage.textContent =
        "شكرًا لك! تم تسجيل استفادتك من هذا الدليل.";

}

// Button
benefitedButton.addEventListener("click", async function () {

    // Prevent another click
    if (
        localStorage.getItem(benefitedStorageKey) === "true"
    ) {
        return;
    }


    try {

        benefitedButton.disabled = true;


        // Increase counter by 1
        await updateDoc(guideRef, {
            beneficiaries: increment(1)
        });


        // Remember this browser
        localStorage.setItem(
            benefitedStorageKey,
            "true"
        );


        // Load new number
        await loadBenefitedCount();


        // Change button
        buttonText.textContent =
            "تم تسجيل استفادتك";

        buttonIcon.textContent =
            "✓";

        successMessage.textContent =
            "شكرًا لك! تم تسجيل استفادتك من هذا الدليل.";


    } catch (error) {
        console.error("Error updating count:", error);

        benefitedButton.disabled = false;

        successMessage.textContent =
            "حدثت مشكلة أثناء التسجيل. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.";

        successMessage.style.color = "#dc2626";
    }

});


// Start
loadBenefitedCount();
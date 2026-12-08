import {
    getDoc,
    updateDoc,
    increment
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import { guideRef } from "./firebase.js";

import {
    sortedGovernorates,
    isValidGovernorate
} from "./governorates.js";


// =========================
//  Elements
// =========================

const benefitedButton = document.getElementById("benefitedButton");
const benefitedCount = document.getElementById("benefitedCount");
const buttonText = document.getElementById("buttonText");
const buttonIcon = document.getElementById("buttonIcon");
const successMessage = document.getElementById("successMessage");

const governoratePanel = document.getElementById("governoratePanel");
const governorateSelect = document.getElementById("governorateSelect");
const governorateSubmit = document.getElementById("governorateSubmit");
const dashboardLink = document.getElementById("dashboardLink");


// =========================
//  Browser memory (localStorage)
// =========================

const benefitedStorageKey = "student_guide_benefited";
const governorateStorageKey = "student_guide_governorate";

// Wrapped in try/catch because some browsers (private mode) block storage
function readStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch { /* ignore */ }
}

function isBenefited() {
    return readStorage(benefitedStorageKey) === "true";
}


// =========================
//  Counter
// =========================

async function loadBenefitedCount() {
    try {
        const guideSnapshot = await getDoc(guideRef);

        if (guideSnapshot.exists()) {
            const data = guideSnapshot.data();

            benefitedCount.textContent = data.beneficiaries || 0;
        }

    } catch (error) {
        console.error("Error loading count:", error);
    }
}


// =========================
//  Messages
// =========================

function showMessage(text, isError) {
    successMessage.textContent = text;
    successMessage.classList.toggle("is-error", Boolean(isError));
}


// =========================
//  Governorate list
// =========================

function fillGovernorates() {
    sortedGovernorates("ar").forEach(function (governorate) {
        const option = document.createElement("option");

        option.value = governorate.id;
        option.textContent = governorate.ar;

        governorateSelect.append(option);
    });
}


// =========================
//  "Thank you" state
// =========================

function showThanks(governorateId) {
    benefitedButton.disabled = true;
    benefitedButton.setAttribute("aria-expanded", "false");

    buttonText.textContent = "تم تسجيل استفادتك";
    buttonIcon.textContent = "✓";

    governoratePanel.hidden = true;

    showMessage("شكرًا لك! تم تسجيل استفادتك من هذا الدليل.", false);

    if (isValidGovernorate(governorateId)) {
        dashboardLink.href = "dashboard/?gov=" + governorateId;
        dashboardLink.textContent =
            "📊 اضغط هنا لمعرفة عدد المستفيدين من هذا الدليل في محافظتك";
    } else {
        // People who registered before governorates existed
        dashboardLink.href = "dashboard/";
        dashboardLink.textContent =
            "📊 اضغط هنا لمعرفة عدد المستفيدين من هذا الدليل في كل محافظة";
    }

    dashboardLink.hidden = false;
}


// =========================
//  Events
// =========================

// Step 1: the button only opens the governorate choice
benefitedButton.addEventListener("click", function () {

    if (isBenefited()) {
        return;
    }

    governoratePanel.hidden = false;
    benefitedButton.setAttribute("aria-expanded", "true");

    governoratePanel.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

    governorateSelect.focus();
});


// Step 2: "Send" registers the benefit + the governorate
governorateSubmit.addEventListener("click", async function () {

    if (isBenefited()) {
        return;
    }

    const governorateId = governorateSelect.value;

    if (!isValidGovernorate(governorateId)) {
        showMessage("الرجاء اختيار محافظتك أولًا.", true);
        governorateSelect.focus();
        return;
    }

    governorateSubmit.disabled = true;
    governorateSelect.disabled = true;
    showMessage("", false);

    try {

        // One write: total +1 and this governorate +1
        await updateDoc(guideRef, {
            beneficiaries: increment(1),
            ["governorates." + governorateId]: increment(1)
        });

        writeStorage(benefitedStorageKey, "true");
        writeStorage(governorateStorageKey, governorateId);

        await loadBenefitedCount();

        showThanks(governorateId);

    } catch (error) {
        console.error("Error updating count:", error);

        governorateSubmit.disabled = false;
        governorateSelect.disabled = false;

        showMessage(
            "حدثت مشكلة أثناء التسجيل. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.",
            true
        );
    }
});


// =========================
//  Start
// =========================

fillGovernorates();

if (isBenefited()) {
    showThanks(readStorage(governorateStorageKey));
}

loadBenefitedCount();
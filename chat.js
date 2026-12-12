// =========================
//  الضالعي AI — واجهة الشات
// =========================

// On Netlify the chat goes through /api/chat (same site), because
// workers.dev is blocked on some Yemeni networks.
// Everywhere else it talks to the Cloudflare Worker directly.
const WORKER_URL = window.location.hostname.endsWith(".netlify.app")
    ? "/api/chat"
    : "https://aldhalei-ai.iamasshs.workers.dev";
const DAILY_LIMIT = 3;            // نفس الحد في الـ Worker (للعرض فقط، الحد الفعلي في الخادم)
const MAX_CHARS = 300;            // نفس الحد في الـ Worker
const STORAGE_KEY = "aldhalei_ai_usage_v2";     // v2: resets old counters
const DEVICE_KEY = "aldhalei_ai_device";
const REQUEST_TIMEOUT_MS = 25000;

const SUGGESTIONS = [
    "ما الوثائق المطلوبة للتقديم؟",
    "كم تزكية أحتاج؟",
    "ما درجة التوفل المطلوبة؟"
];


// ---------- عدّاد الاستخدام المحلي (للعرض فقط) ----------

// تاريخ اليوم بتوقيت عدن (UTC+3) ليتوافق مع الـ Worker
function today() {
    return new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);
}

function getUsed() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        return data.day === today() ? Number(data.used) || 0 : 0;
    } catch {
        return 0;
    }
}

// معرّف عشوائي مجهول لهذا المتصفح (لا يحتوي أي بيانات شخصية)
function getDeviceId() {
    try {
        let id = localStorage.getItem(DEVICE_KEY);

        if (!id || !/^[A-Za-z0-9-]{16,64}$/.test(id)) {
            id = (window.crypto && crypto.randomUUID)
                ? crypto.randomUUID()
                : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12) + "-" + Math.random().toString(36).slice(2, 12);

            localStorage.setItem(DEVICE_KEY, id);
        }

        return id;
    } catch {
        return "";
    }
}

function setUsed(used) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ day: today(), used })
        );
    } catch { /* تجاهل */ }
}


// ---------- بناء الواجهة ----------

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

const fab = el("button", "ai-fab");
fab.type = "button";
fab.setAttribute("aria-label", "افتح مساعد الضالعي AI");
fab.setAttribute("aria-expanded", "false");
fab.innerHTML = '<svg class="icon" viewBox="0 0 640 512" aria-hidden="true" focusable="false"><path d="M352 0c0-17.7-14.3-32-32-32S288-17.7 288 0l0 64-96 0c-53 0-96 43-96 96l0 224c0 53 43 96 96 96l256 0c53 0 96-43 96-96l0-224c0-53-43-96-96-96l-96 0 0-64zM160 368c0-13.3 10.7-24 24-24l32 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-32 0c-13.3 0-24-10.7-24-24zm120 0c0-13.3 10.7-24 24-24l32 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-32 0c-13.3 0-24-10.7-24-24zm120 0c0-13.3 10.7-24 24-24l32 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-32 0c-13.3 0-24-10.7-24-24zM224 176a48 48 0 1 1 0 96 48 48 0 1 1 0-96zm144 48a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zM64 224c0-17.7-14.3-32-32-32S0 206.3 0 224l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96zm544-32c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32z"/></svg><span>الضالعي AI</span>';

const panel = el("section", "ai-panel");
panel.setAttribute("role", "dialog");
panel.setAttribute("aria-label", "الضالعي AI");
panel.hidden = true;

const header = el("div", "ai-header");
const headerText = el("div", "ai-header-text");
headerText.append(
    el("strong", "", "الضالعي AI"),
    el("small", "", "يجيب عن استفسارات هذا الدليل")
);
const closeBtn = el("button", "ai-close");
closeBtn.type = "button";
closeBtn.setAttribute("aria-label", "إغلاق");
closeBtn.textContent = "✕";
header.append(headerText, closeBtn);

const messages = el("div", "ai-messages");
messages.setAttribute("aria-live", "polite");

const suggestions = el("div", "ai-suggestions");

const remainingBar = el("div", "ai-remaining");

const form = el("div", "ai-form");
const input = el("textarea", "ai-input");
input.rows = 1;
input.maxLength = MAX_CHARS;
input.placeholder = "اكتب سؤالك عن الدليل...";
input.setAttribute("aria-label", "سؤالك");
const sendBtn = el("button", "ai-send");
sendBtn.type = "button";
sendBtn.setAttribute("aria-label", "إرسال");
sendBtn.innerHTML = '<svg class="icon" viewBox="0 0 576 512" aria-hidden="true" focusable="false"><path d="M536.4-26.3c9.8-3.5 20.6-1 28 6.3s9.8 18.2 6.3 28l-178 496.9c-5 13.9-18.1 23.1-32.8 23.1-14.2 0-27-8.6-32.3-21.7l-64.2-158c-4.5-11-2.5-23.6 5.2-32.6l94.5-112.4c5.1-6.1 4.7-15-.9-20.6s-14.6-6-20.6-.9L229.2 276.1c-9.1 7.6-21.6 9.6-32.6 5.2L38.1 216.8c-13.1-5.3-21.7-18.1-21.7-32.3 0-14.7 9.2-27.8 23.1-32.8l496.9-178z"/></svg>';
form.append(input, sendBtn);

panel.append(header, messages, suggestions, remainingBar, form);
document.body.append(fab, panel);


// ---------- الحالة ----------

let busy = false;
let introShown = false;

function remaining() {
    return Math.max(0, DAILY_LIMIT - getUsed());
}

function updateRemaining() {
    const left = remaining();

    remainingBar.textContent =
        left > 0
            ? `الأسئلة المتبقية اليوم: ${left} من ${DAILY_LIMIT}`
            : "انتهت أسئلتك اليوم. عد غدًا بإذن الله.";

    const locked = left === 0;
    input.disabled = locked;
    sendBtn.disabled = locked || busy;
    input.placeholder = locked
        ? "انتهت أسئلتك لهذا اليوم"
        : "اكتب سؤالك عن الدليل...";
}

function addMessage(text, who) {
    const bubble = el("div", `ai-msg ai-msg-${who}`, text);
    bubble.dir = "auto";
    messages.append(bubble);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
}

function showIntro() {
    if (introShown) return;
    introShown = true;

    addMessage(
        `مرحبًا! أنا «الضالعي AI». أجيب باختصار عن استفساراتك المتعلقة بهذا الدليل. لديك ${DAILY_LIMIT} أسئلة يوميًا.`,
        "bot"
    );

    if (remaining() > 0) {
        SUGGESTIONS.forEach(function (question) {
            const chip = el("button", "ai-chip", question);
            chip.type = "button";
            chip.addEventListener("click", function () {
                send(question);
            });
            suggestions.append(chip);
        });
    }
}


// ---------- الإرسال ----------

const ERROR_MESSAGES = {
    user_limit: "وصلت إلى الحد اليومي (3 أسئلة). عد غدًا بإذن الله.",
    ip_limit: "تم تجاوز الحد المسموح لشبكتك اليوم. حاول لاحقًا أو من شبكة أخرى.",
    global_limit: "المساعد مشغول حاليًا لكثرة الاستخدام. حاول لاحقًا أو اقرأ الدليل مباشرة.",
    too_long: `سؤالك طويل، اختصره في ${MAX_CHARS} حرفًا أو أقل.`,
    empty_question: "اكتب سؤالك أولًا.",
    ai_unavailable: "تعذر الرد الآن، ولم يُحسب هذا السؤال عليك. حاول مرة أخرى بعد قليل.",
    network: "تعذر الاتصال. تأكد من الإنترنت وحاول مرة أخرى."
};

async function send(presetQuestion) {
    if (busy) return;

    const question = (presetQuestion || input.value).trim();
    if (!question) return;

    if (remaining() === 0) {
        updateRemaining();
        return;
    }

    busy = true;
    suggestions.replaceChildren();
    input.value = "";
    resizeInput();
    sendBtn.disabled = true;

    addMessage(question, "user");
    const typing = addMessage("يكتب...", "bot");
    typing.classList.add("ai-typing");

    const controller = new AbortController();
    const timer = setTimeout(function () {
        controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(WORKER_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, deviceId: getDeviceId() }),
            signal: controller.signal
        });

        const data = await response.json().catch(function () {
            return {};
        });

        if (response.ok && data.answer) {
            typing.textContent = data.answer;
            typing.classList.remove("ai-typing");

            if (typeof data.remaining === "number") {
                setUsed(DAILY_LIMIT - data.remaining);
            } else {
                setUsed(getUsed() + 1);
            }
        } else {
            const code = data.error || "ai_unavailable";

            typing.textContent = ERROR_MESSAGES[code] || ERROR_MESSAGES.ai_unavailable;
            typing.classList.remove("ai-typing");
            typing.classList.add("ai-msg-error");

            if (code === "user_limit") {
                setUsed(DAILY_LIMIT);
            }
        }

    } catch (error) {
        typing.textContent = ERROR_MESSAGES.network;
        typing.classList.remove("ai-typing");
        typing.classList.add("ai-msg-error");

    } finally {
        clearTimeout(timer);
        busy = false;
        updateRemaining();
        messages.scrollTop = messages.scrollHeight;
        if (!input.disabled) input.focus();
    }
}


// ---------- فتح وإغلاق ----------

function openPanel() {
    panel.hidden = false;
    fab.setAttribute("aria-expanded", "true");
    document.body.classList.add("ai-open");
    showIntro();
    updateRemaining();
    if (!input.disabled) input.focus();
}

function closePanel() {
    panel.hidden = true;
    fab.setAttribute("aria-expanded", "false");
    document.body.classList.remove("ai-open");
    fab.focus();
}

fab.addEventListener("click", function () {
    panel.hidden ? openPanel() : closePanel();
});

closeBtn.addEventListener("click", closePanel);

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden) closePanel();
});

sendBtn.addEventListener("click", function () {
    send();
});

input.addEventListener("keydown", function (event) {
    // Enter يرسل، وShift+Enter سطر جديد
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        send();
    }
});

function resizeInput() {
    input.style.height = "auto";
    const height = Math.min(input.scrollHeight, 96);
    input.style.height = height + "px";
    input.style.overflowY = input.scrollHeight > 96 ? "auto" : "hidden";
}

input.addEventListener("input", resizeInput);

updateRemaining();
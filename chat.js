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
    "كيف أكتب سيرتي الذاتية؟",
    "ماذا أفعل إن قُبلت في منحة لا أريدها؟"
];

// حسابات المؤلف (كما في آخر صفحة من الدليل)
const SITE_URL = "https://scholarship-guide-for-yemeni-students.netlify.app/";
const CONTACTS = [
    { label: "Instagram", href: "https://www.instagram.com/iamasshs/", icon: '<svg class="icon" viewBox="0 0 448 512" aria-hidden="true" focusable="false"><path d="M224.3 141a115 115 0 1 0 -.6 230 115 115 0 1 0 .6-230zm-.6 40.4a74.6 74.6 0 1 1 .6 149.2 74.6 74.6 0 1 1 -.6-149.2zm93.4-45.1a26.8 26.8 0 1 1 53.6 0 26.8 26.8 0 1 1 -53.6 0zm129.7 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM399 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"/></svg>' },
    { label: "X", href: "https://x.com/IamASShS", icon: '<svg class="icon" viewBox="0 0 448 512" aria-hidden="true" focusable="false"><path d="M357.2 48L427.8 48 273.6 224.2 455 464 313 464 201.7 318.6 74.5 464 3.8 464 168.7 275.5-5.2 48 140.4 48 240.9 180.9 357.2 48zM332.4 421.8l39.1 0-252.4-333.8-42 0 255.3 333.8z"/></svg>' },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/iamasshs", icon: '<svg class="icon" viewBox="0 0 448 512" aria-hidden="true" focusable="false"><path d="M100.3 448l-92.9 0 0-299.1 92.9 0 0 299.1zM53.8 108.1C24.1 108.1 0 83.5 0 53.8 0 39.5 5.7 25.9 15.8 15.8s23.8-15.8 38-15.8 27.9 5.7 38 15.8 15.8 23.8 15.8 38c0 29.7-24.1 54.3-53.8 54.3zM447.9 448l-92.7 0 0-145.6c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7l0 148.1-92.8 0 0-299.1 89.1 0 0 40.8 1.3 0c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3l0 164.3-.1 0z"/></svg>' },
    { label: "Facebook", href: "https://www.facebook.com/IamASShS/", icon: '<svg class="icon" viewBox="0 0 320 512" aria-hidden="true" focusable="false"><path d="M80 299.3l0 212.7 116 0 0-212.7 86.5 0 18-97.8-104.5 0 0-34.6c0-51.7 20.3-71.5 72.7-71.5 16.3 0 29.4 .4 37 1.2l0-88.7C291.4 4 256.4 0 236.2 0 129.3 0 80 50.5 80 159.4l0 42.1-66 0 0 97.8 66 0z"/></svg>' },
    { label: "Email", href: "mailto:asshaieas@gmail.com", icon: '<svg class="icon" viewBox="0 0 512 512" aria-hidden="true" focusable="false"><path d="M48 64c-26.5 0-48 21.5-48 48 0 15.1 7.1 29.3 19.2 38.4l208 156c17.1 12.8 40.5 12.8 57.6 0l208-156c12.1-9.1 19.2-23.3 19.2-38.4 0-26.5-21.5-48-48-48L48 64zM0 196L0 384c0 35.3 28.7 64 64 64l384 0c35.3 0 64-28.7 64-64l0-188-198.4 148.8c-34.1 25.6-81.1 25.6-115.2 0L0 196z"/></svg>' }
];
const WHATSAPP_ICON = '<svg class="icon" viewBox="0 0 448 512" aria-hidden="true" focusable="false"><path d="M380.9 97.1c-41.9-42-97.7-65.1-157-65.1-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480 117.7 449.1c32.4 17.7 68.9 27 106.1 27l.1 0c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3 18.6-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1s56.2 81.2 56.1 130.5c0 101.8-84.9 184.6-186.6 184.6zM325.1 300.5c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8s-14.3 18-17.6 21.8c-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7s-12.5-30.1-17.1-41.2c-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2s-9.7 1.4-14.8 6.9c-5.1 5.6-19.4 19-19.4 46.3s19.9 53.7 22.6 57.4c2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4s4.6-24.1 3.2-26.4c-1.3-2.5-5-3.9-10.5-6.6z"/></svg>';
const SHARE_TEXT = "دليل مجاني يشرح لطلاب اليمن كيف يقدّمون على المنح الدراسية حول العالم بأنفسهم خطوة بخطوة 🎓\n" + SITE_URL;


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
        left === 0
            ? `انتهت أسئلتك اليوم، وتتجدد ${resetText()}.`
            : left === 1
                ? "🎯 بقي لك سؤال واحد اليوم، اجعله أهم سؤال عندك"
                : `الأسئلة المتبقية اليوم: ${left} من ${DAILY_LIMIT}`;
    remainingBar.classList.toggle("is-last", left === 1);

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

// الوقت المتبقي حتى منتصف الليل بتوقيت اليمن (موعد تجدد الأسئلة)
function resetText() {
    const dayMs = 24 * 3600 * 1000;
    const now = Date.now() + 3 * 3600 * 1000;
    const hours = Math.ceil((dayMs - (now % dayMs)) / 3600000);
    if (hours <= 1) return "خلال أقل من ساعة";
    if (hours === 2) return "بعد ساعتين";
    if (hours <= 10) return `بعد ${hours} ساعات`;
    return `بعد ${hours} ساعة`;
}

// يفصل سطر المرجع «📖 ...» عن نص الإجابة ويعرضه أسفل الفقاعة
function showAnswer(bubble, answer) {
    const lines = answer.trim().split("\n");
    let source = "";

    if (lines.length > 1 && lines[lines.length - 1].trim().startsWith("📖")) {
        source = lines.pop().trim();
    }

    bubble.textContent = lines.join("\n").trim();

    if (source) {
        const tag = el("span", "ai-source", source);
        tag.dir = "rtl";
        bubble.append(tag);
    }
}

let farewellShown = false;

// بطاقة الوداع بعد آخر سؤال: حسابات المؤلف + مشاركة الدليل
function showFarewell() {
    if (farewellShown) return;
    farewellShown = true;

    const card = el("div", "ai-farewell");

    card.append(
        el("strong", "", "انتهت أسئلتك لليوم 🌙"),
        el("p", "", `أسئلتك تتجدد ${resetText()}. وإن كان عندك استفسار يحتاج تفصيلًا أكثر، فتواصل مع عبدالباسط مباشرة بعد قراءة الدليل:`)
    );

    const links = el("div", "ai-farewell-links");

    CONTACTS.forEach(function (contact) {
        const a = el("a", "ai-farewell-link");
        a.href = contact.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.title = contact.label;
        a.setAttribute("aria-label", contact.label);
        a.innerHTML = contact.icon;
        links.append(a);
    });

    const share = el("a", "ai-share");
    share.href = "https://wa.me/?text=" + encodeURIComponent(SHARE_TEXT);
    share.target = "_blank";
    share.rel = "noopener noreferrer";
    share.innerHTML = WHATSAPP_ICON;
    share.append(el("span", "", "شارك الدليل مع زميل في الثانوية"));

    card.append(links, share);
    messages.append(card);
    messages.scrollTop = messages.scrollHeight;
}

function showIntro() {
    if (introShown) return;
    introShown = true;

    addMessage(
        `مرحبًا! أنا «الضالعي AI». أجيب باختصار عن استفساراتك المتعلقة بهذا الدليل، وأخبرك أين تجد الإجابة فيه 📖. لديك ${DAILY_LIMIT} أسئلة يوميًا.`,
        "bot"
    );

    if (remaining() === 0) {
        showFarewell();
    }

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
            typing.classList.remove("ai-typing");
            showAnswer(typing, data.answer);

            if (typeof data.remaining === "number") {
                setUsed(DAILY_LIMIT - data.remaining);
            } else {
                setUsed(getUsed() + 1);
            }

            if (remaining() === 0) {
                showFarewell();
            }
        } else {
            const code = data.error || "ai_unavailable";

            typing.textContent = ERROR_MESSAGES[code] || ERROR_MESSAGES.ai_unavailable;
            typing.classList.remove("ai-typing");
            typing.classList.add("ai-msg-error");

            if (code === "user_limit") {
                setUsed(DAILY_LIMIT);
                showFarewell();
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
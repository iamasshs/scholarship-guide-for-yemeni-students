// =========================
//  Dashboard: beneficiaries by governorate
// =========================

import { getDoc } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import { guideRef } from "../firebase.js";

import {
    GOVERNORATES,
    ABROAD_ID,
    governorateName,
    isValidGovernorate
} from "../governorates.js";


// ---------- Settings ----------

const LANG_KEY = "dashboard_lang";
const GOV_KEY = "student_guide_governorate";   // saved by the main page (Step 8)

const params = new URLSearchParams(window.location.search);
const isDemo = params.get("demo") === "1";

const numberFormat = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1
});


// ---------- Texts (Arabic / English) ----------

const TEXT = {
    ar: {
        pageTitle: "إحصائيات المستفيدين | دليل المنح الدراسية للطلاب اليمنيين",
        title: "إحصائيات المستفيدين من الدليل",
        subtitle: "Guide Beneficiaries Dashboard",
        back: "العودة إلى الدليل",
        langButton: "English",
        demo: "⚠️ هذه بيانات تجريبية لمعاينة الشكل فقط، وليست أرقامًا حقيقية.",
        loading: "جارٍ تحميل البيانات...",
        error: "تعذر تحميل البيانات. تأكد من الاتصال بالإنترنت وحاول مرة أخرى.",
        empty: "لا توجد بيانات للمحافظات بعد. كن أول من يسجّل استفادته من الصفحة الرئيسية!",
        statTotal: "إجمالي المستفيدين",
        statTop: "أعلى محافظة استفادة",
        statReached: "المحافظات التي وصلها الدليل",
        myGovTitle: "محافظتك",
        chartTitle: "نسبة المستفيدين حسب المحافظة",
        scrollHint: "اسحب الرسم يمينًا ويسارًا لعرض باقي المحافظات.",
        tableTitle: "الأرقام بالتفصيل",
        thRank: "#",
        thGov: "المحافظة",
        thCount: "عدد المستفيدين",
        thPercent: "النسبة",
        xAxis: "المحافظة",
        yAxis: "نسبة المستفيدين (%)",
        chartLabel: "رسم بياني بنسبة المستفيدين في كل محافظة",
        people: "مستفيد",
        rank: "الترتيب",
        count: "العدد",
        percent: "النسبة",
        note: function (known, total) {
            return "النسب محسوبة من " + known + " مستفيد حدّدوا محافظتهم، من أصل " + total + " مستفيد.";
        },
        reached: function (n, all) {
            return n + " من " + all;
        },
        accounts: "حساباتي",
        footer1: "جميع حقوق هذا الدليل محفوظة لعبد الباسط بن صالح الضالعي",
        footer2: "© 2026 جميع الحقوق محفوظة"
    },

    en: {
        pageTitle: "Beneficiaries Dashboard | Yemeni Students' Scholarship Guide",
        title: "Guide Beneficiaries Dashboard",
        subtitle: "إحصائيات المستفيدين من الدليل",
        back: "Back to the guide",
        langButton: "العربية",
        demo: "⚠️ This is sample data to preview the design only, not real numbers.",
        loading: "Loading data...",
        error: "Could not load the data. Check your connection and try again.",
        empty: "No governorate data yet. Be the first to register from the main page!",
        statTotal: "Total beneficiaries",
        statTop: "Top governorate",
        statReached: "Governorates reached",
        myGovTitle: "Your governorate",
        chartTitle: "Share of beneficiaries by governorate",
        scrollHint: "Swipe the chart left and right to see the other governorates.",
        tableTitle: "Detailed numbers",
        thRank: "#",
        thGov: "Governorate",
        thCount: "Beneficiaries",
        thPercent: "Share",
        xAxis: "Governorate",
        yAxis: "Share of beneficiaries (%)",
        chartLabel: "Bar chart of the share of beneficiaries in each governorate",
        people: "beneficiaries",
        rank: "Rank",
        count: "Beneficiaries",
        percent: "Share",
        note: function (known, total) {
            return "Shares are calculated from " + known + " beneficiaries who chose their governorate, out of " + total + " in total.";
        },
        reached: function (n, all) {
            return n + " of " + all;
        },
        accounts: "My accounts",
        footer1: "All rights of this guide are reserved to Abdulbaset bin Saleh Al-Dhalei",
        footer2: "© 2026 All rights reserved"
    }
};


// ---------- State ----------

let lang = loadLang();
let state = null;       // filled after the data loads
let chart = null;
let statusKey = "loading";   // which message the status line shows now
let myGov = findMyGovernorate();


// ---------- Elements ----------

const langButton = document.getElementById("langButton");
const statusMessage = document.getElementById("statusMessage");
const demoBanner = document.getElementById("demoBanner");
const statsGrid = document.getElementById("statsGrid");
const myGovCard = document.getElementById("myGovCard");
const chartCard = document.getElementById("chartCard");
const tableCard = document.getElementById("tableCard");
const canvas = document.getElementById("govChart");


// ---------- Helpers ----------

function loadLang() {
    try {
        const saved = localStorage.getItem(LANG_KEY);
        return saved === "en" ? "en" : "ar";
    } catch {
        return "ar";
    }
}

function saveLang() {
    try {
        localStorage.setItem(LANG_KEY, lang);
    } catch { /* ignore */ }
}

// The governorate comes from the link (?gov=taiz) or from this browser's memory
function findMyGovernorate() {
    const fromLink = params.get("gov");

    if (fromLink && isValidGovernorate(fromLink)) {
        return fromLink;
    }

    try {
        const saved = localStorage.getItem(GOV_KEY);

        if (saved && isValidGovernorate(saved)) {
            return saved;
        }
    } catch { /* ignore */ }

    return null;
}

function cssColor(name, fallback) {
    const value = getComputedStyle(document.documentElement)
        .getPropertyValue(name)
        .trim();

    return value || fallback;
}

function fmt(number) {
    return numberFormat.format(number);
}


// ---------- Data ----------

// Sample numbers for ?demo=1
const DEMO_DATA = {
    total: 140,
    counts: {
        al_dhale: 38, taiz: 24, aden: 16, ibb: 14, sanaa: 9,
        amanat_al_asimah: 8, hadramaut: 6, lahj: 5, abroad: 4,
        dhamar: 3, hodeidah: 2, abyan: 1
    }
};

async function fetchData() {
    if (isDemo) {
        return DEMO_DATA;
    }

    const snapshot = await getDoc(guideRef);

    if (!snapshot.exists()) {
        return { total: 0, counts: {} };
    }

    const data = snapshot.data();

    return {
        total: Number(data.beneficiaries) || 0,
        counts: data.governorates || {}
    };
}

// Turns the raw data into sorted rows with percentages
function buildState(raw) {
    const rows = GOVERNORATES.map(function (g, index) {
        return {
            id: g.id,
            index: index,
            count: Math.max(0, Number(raw.counts[g.id]) || 0),
            percent: 0
        };
    });

    const known = rows.reduce(function (sum, row) {
        return sum + row.count;
    }, 0);

    rows.forEach(function (row) {
        row.percent = known ? Math.round((row.count / known) * 1000) / 10 : 0;
    });

    // Highest first; ties keep the project order
    rows.sort(function (a, b) {
        return b.count - a.count || a.index - b.index;
    });

    return {
        total: Math.max(raw.total, known),
        known: known,
        rows: rows
    };
}


// ---------- Rendering ----------

function setText(id, text) {
    document.getElementById(id).textContent = text;
}

function applyStaticTexts() {
    const t = TEXT[lang];

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach(function (node) {
        const key = node.getAttribute("data-i18n");

        if (typeof t[key] === "string") {
            node.textContent = t[key];
        }
    });

    if (!document.getElementById("statusMessage").hidden) {
        document.getElementById("statusMessage").textContent = t[statusKey];
    }

    langButton.textContent = t.langButton;
    canvas.setAttribute("aria-label", t.chartLabel);
}

function renderStats() {
    const t = TEXT[lang];
    const top = state.rows[0];
    const yemeniCount = GOVERNORATES.length - 1;

    const reached = state.rows.filter(function (row) {
        return row.count > 0 && row.id !== ABROAD_ID;
    }).length;

    setText("statTotal", fmt(state.total));
    setText("statReached", t.reached(reached, yemeniCount));

    if (top.count > 0) {
        setText("statTop", governorateName(top.id, lang));
        setText("statTopSub", fmt(top.percent) + "% (" + fmt(top.count) + " " + t.people + ")");
    } else {
        setText("statTop", "-");
        setText("statTopSub", "");
    }
}

function renderMyGovernorate() {
    if (!myGov) {
        myGovCard.hidden = true;
        return;
    }

    const t = TEXT[lang];
    const withData = state.rows.filter(function (row) {
        return row.count > 0;
    });
    const row = state.rows.find(function (r) {
        return r.id === myGov;
    });
    const rank = withData.indexOf(row) + 1;

    setText("myGovName", governorateName(myGov, lang));

    let details = t.count + ": " + fmt(row.count) + "  •  " + t.percent + ": " + fmt(row.percent) + "%";

    if (rank > 0) {
        details += "  •  " + t.rank + ": " + rank;
    }

    setText("myGovDetails", details);
    myGovCard.hidden = false;
}

function renderTable() {
    const body = document.getElementById("tableBody");
    body.replaceChildren();

    state.rows.forEach(function (row, index) {
        const tr = document.createElement("tr");

        if (row.id === myGov) {
            tr.className = "is-mine";
        }

        [
            String(index + 1),
            governorateName(row.id, lang),
            fmt(row.count),
            fmt(row.percent) + "%"
        ].forEach(function (value) {
            const td = document.createElement("td");
            td.textContent = value;
            tr.append(td);
        });

        body.append(tr);
    });
}

function renderChart() {
    const t = TEXT[lang];
    const isRtl = lang === "ar";
    const rows = state.rows;

    const mainColor = cssColor("--main-color", "#040c1f");
    const successColor = cssColor("--success-color", "#16a34a");
    const mutedColor = cssColor("--muted-color", "#6b7280");

    const biggest = Math.max.apply(null, rows.map(function (r) { return r.percent; }));

    if (chart) {
        chart.destroy();
    }

    Chart.defaults.font.family = lang === "ar"
        ? "Cairo, sans-serif"
        : "Poppins, Cairo, sans-serif";

    chart = new Chart(canvas, {
        type: "bar",

        data: {
            labels: rows.map(function (r) { return governorateName(r.id, lang); }),
            datasets: [{
                data: rows.map(function (r) { return r.percent; }),
                backgroundColor: rows.map(function (r) {
                    return r.id === myGov ? successColor : mainColor;
                }),
                borderRadius: 6,
                maxBarThickness: 36
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: { display: false },
                tooltip: {
                    rtl: isRtl,
                    textDirection: isRtl ? "rtl" : "ltr",
                    callbacks: {
                        label: function (context) {
                            const row = rows[context.dataIndex];
                            return fmt(row.percent) + "% (" + fmt(row.count) + " " + t.people + ")";
                        }
                    }
                }
            },

            scales: {
                x: {
                    reverse: isRtl,
                    grid: { display: false },
                    ticks: {
                        autoSkip: false,
                        minRotation: 45,
                        maxRotation: 60,
                        color: mutedColor
                    },
                    title: { display: true, text: t.xAxis, color: mutedColor }
                },
                y: {
                    beginAtZero: true,
                    position: isRtl ? "right" : "left",
                    suggestedMax: Math.min(100, Math.ceil(biggest * 1.15)),
                    ticks: {
                        color: mutedColor,
                        callback: function (value) { return value + "%"; }
                    },
                    title: { display: true, text: t.yAxis, color: mutedColor }
                }
            }
        }
    });
}

function render() {
    applyStaticTexts();

    if (!state) {
        return;
    }

    const t = TEXT[lang];

    renderStats();
    renderMyGovernorate();

    if (state.known === 0) {
        // No governorate data yet: show only the total and a friendly message
        chartCard.hidden = true;
        tableCard.hidden = true;
        statusKey = "empty";
        statusMessage.hidden = false;
        statusMessage.className = "dash-status";
        statusMessage.textContent = t.empty;
        return;
    }

    statusMessage.hidden = true;

    setText("chartNote", t.note(fmt(state.known), fmt(state.total)));

    chartCard.hidden = false;
    tableCard.hidden = false;

    renderTable();
    renderChart();
}


// ---------- Events ----------

langButton.addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    saveLang();
    render();
});


// ---------- Start ----------

async function start() {
    demoBanner.hidden = !isDemo;
    applyStaticTexts();

    try {
        const raw = await fetchData();

        state = buildState(raw);
        statsGrid.hidden = false;
        render();

    } catch (error) {
        console.error("Error loading dashboard data:", error);

        statusKey = "error";
        statusMessage.hidden = false;
        statusMessage.className = "dash-status is-error";
        statusMessage.textContent = TEXT[lang].error;
    }
}

start();
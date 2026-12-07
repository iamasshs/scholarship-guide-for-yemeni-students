// =========================
//  The "id" is stored in Firestore, so NEVER rename it
//  after people start using the site.
// =========================

export const ABROAD_ID = "abroad";

export const GOVERNORATES = [
    { id: "al_dhale",         ar: "الضالع",        en: "Ad Dali'" },
    { id: "aden",             ar: "عدن",           en: "Aden" },
    { id: "lahj",             ar: "لحج",           en: "Lahij" },
    { id: "abyan",            ar: "أبين",          en: "Abyan" },
    { id: "shabwah",          ar: "شبوة",          en: "Shabwah" },
    { id: "hadramaut",        ar: "حضرموت",        en: "Hadramawt" },
    { id: "al_mahrah",        ar: "المهرة",        en: "Al Mahrah" },
    { id: "socotra",          ar: "سقطرى",         en: "Socotra" },
    { id: "amanat_al_asimah", ar: "أمانة العاصمة", en: "Amanat Al Asimah (Sana'a City)" },
    { id: "sanaa",            ar: "صنعاء",         en: "Sana'a" },
    { id: "taiz",             ar: "تعز",           en: "Taiz" },
    { id: "ibb",              ar: "إب",            en: "Ibb" },
    { id: "hodeidah",         ar: "الحديدة",       en: "Al Hudaydah" },
    { id: "hajjah",           ar: "حجة",           en: "Hajjah" },
    { id: "dhamar",           ar: "ذمار",          en: "Dhamar" },
    { id: "al_bayda",         ar: "البيضاء",       en: "Al Bayda" },
    { id: "al_jawf",          ar: "الجوف",         en: "Al Jawf" },
    { id: "marib",            ar: "مأرب",          en: "Marib" },
    { id: "al_mahwit",        ar: "المحويت",       en: "Al Mahwit" },
    { id: "amran",            ar: "عمران",         en: "Amran" },
    { id: "raymah",           ar: "ريمة",          en: "Raymah" },
    { id: "saada",            ar: "صعدة",          en: "Saada" },
    { id: ABROAD_ID,          ar: "خارج اليمن",    en: "Outside Yemen" }
];

// Name of a governorate in the chosen language ("ar" or "en")
export function governorateName(id, lang) {
    const item = GOVERNORATES.find(function (g) {
        return g.id === id;
    });

    return item ? item[lang] : id;
}

// Return governorates in the predefined project order.
// Outside Yemen is always last.
export function sortedGovernorates(lang) {
    return GOVERNORATES.map(function (g) {
        return {
            id: g.id,
            ar: g.ar,
            en: g.en
        };
    });
}

// Is this id one of the allowed ones?
export function isValidGovernorate(id) {
    return GOVERNORATES.some(function (g) {
        return g.id === id;
    });
}
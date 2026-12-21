// تشفير AES عبر CryptoJS (متوافق مع البيانات القديمة: المفتاح = uid المستخدم)
export function encryptData(text, secretKey) {
    return text ? CryptoJS.AES.encrypt(text, secretKey).toString() : "";
}
// يرجع null عند الفشل بدل نص خطأ حتى لا يُحتسب كأنه كلمة مرور
export function decryptData(ciphertext, secretKey) {
    if (!ciphertext) return "";
    try {
        const s = CryptoJS.AES.decrypt(ciphertext, secretKey).toString(CryptoJS.enc.Utf8);
        return s || null;
    } catch { return null; }
}

// ---- فك تشفير ذكي للسجلات القديمة ----
// via: "uid" (الحالي) | "legacy" (مفتاح قديم) | "plain" (نص صريح غير مشفّر) | null (فشل)
const OK = s => s && !/[\u0000-\u0008\u000E-\u001F\uFFFD]/.test(s);
const tryKey = (c, k) => { try { const s = CryptoJS.AES.decrypt(c, k).toString(CryptoJS.enc.Utf8); return OK(s) ? s : null; } catch { return null; } };
export function decryptSmart(c, uid, email = "", extra = []) {
    if (!c) return { text: "", via: "uid" };
    let s = tryKey(c, uid); if (s) return { text: s, via: "uid" };
    for (const k of [...extra, email, (email || "").toLowerCase()]) { if (!k) continue; s = tryKey(c, k); if (s) return { text: s, via: "legacy" }; }
    if (!/^U2FsdGVkX1/.test(c)) return { text: c, via: "plain" };
    return { text: null, via: null };
}

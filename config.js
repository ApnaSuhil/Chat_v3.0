/**
 * ApnaSuhil Chat v3.0.0 — Owner Configuration File
 * ===========================================================
 * IMPORTANT: Paste your deployed Google Apps Script Web App URL
 * inside APPS_SCRIPT_URL below BEFORE uploading to GitHub Pages.
 *
 * Normal users will NEVER see or be able to edit the Server URL!
 * Only logged-in Admins can view/change it from Admin Panel -> Server.
 *
 * (First-time owner tip: if you haven't edited this file yet and
 *  want to connect temporarily in browser, open your URL with ?admin_setup=1)
 */
window.APP_CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbw4js59jJYe8pK6t5BDFfeyieksYPdXODk4RuxH-l81B3fOLrZuwyZwc8Inge2wGpMTPQ/exec", // Paste https://script.google.com/macros/s/XXXX/exec here
  APP_NAME: "ApnaSuhil Chat",
  BRAND_CREDIT: "ApnaSuhil Digital Point © 2026",
  DEFAULT_THEME: "crystal-light",
  DEFAULT_LANG: "hi",
  SYNC_INTERVAL_MS: 2200, // Fast foreground sync (CacheService skips empty Sheet scans!)
  BG_SYNC_INTERVAL_MS: 8500,
  CALL_POLL_MS: 700, // Ultra-fast WebRTC signaling poll via CacheService
  MAX_IMAGE_PX: 1280,
  IMAGE_QUALITY: 0.74,
  MAX_UPLOAD_MB: 8,
  DEFAULT_COUNTRY_CODE: "+91",
  DEFAULT_STUN_SERVERS: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" }
  ],
  DEFAULT_QUICK_REPLIES: [
    { cmd: "/timing", title: "Shop Timing", text: "Humari shop timing subah 11:00 AM se raat 9:00 PM tak hai." },
    { cmd: "/docs", title: "CSC Docs List", text: "Kripya Aadhar Card, Passport Photo, aur purana certificate / bank passbook sath laayein." },
    { cmd: "/upi", title: "Payment Info", text: "Aap UPI se online payment kar sakte hain. Payment screenshot yahan bhej dein." },
    { cmd: "/ready", title: "Order / Repair Ready", text: "Aapka kaam/repair complete ho gaya hai. Aap shop se collect kar sakte hain!" },
    { cmd: "/wait", title: "Checking Status", text: "Aapki request mil gayi hai, hum check karke jaldi update dete hain." }
  ]
};

# ApnaSuhil Chat v3.0.0 — Complete Setup & Upgrade Guide
**By ApnaSuhil Digital Point © 2026**

WhatsApp-style private chat, Mobile OTP + Admin Approval, Group Chat, Broadcast, 24h Status Stories, Theme Studio, **Beauty-Filter Video Calling**, and Offline-First PWA for **Android, iOS, Tablet, Windows PC & macOS** — powered by Google Sheets, Drive, Apps Script & GitHub Pages.

---

## 📁 Files Included (17 files)
- `index.html` — Responsive UI (Mobile OTP default tab, Password tab, Admin-only Server URL, Pending Approval auto-unlock screen, 4-digit App Lock PIN, 5 tabs, Pro Video Call + Beauty FX drawer)
- `styles.css` — Apple iOS 27-inspired Liquid Glass UI, 8 built-in themes + customizer, `content-visibility: auto` fast scrolling
- `app.js` — Map-indexed O(1) fast client engine, all v3.0 chat/group/status/admin/theme features
- `video-fx.js` — **Real-time Canvas Beauty Filter & Video Effects Engine** (Natural, Glow, Soft Glam, Bright Studio, Color Filters, BG Blur, Low-Light Boost, Mirror, Studio Frames)
- `webrtc.js` — Fast CacheService-signaled WebRTC Voice/Video engine (Screen Share, Quality HD/480p/360p, Hold, Floating Reactions, Snapshot, Local Recording, Signal Bars, Minimize Floating Bar)
- `idb.js` — Offline-first IndexedDB v3 (`users`, `groups`, `messages`, `outbox`, `calls`, `statuses`, `kv`)
- `config.js` — **Owner-only** Server URL & defaults file
- `sw.js`, `manifest.json`, `.nojekyll`, `icons/` — PWA install + offline shell + GitHub Pages assets
- `Google_Apps_Script/Code.gs` & `appsscript.json` — Complete fast v3.0 backend (10 auto-created Sheet tabs, CacheService dirty-flag sync speedup, OTP + Approval Gate, WebRTC CacheService signaling)

---

## 🔐 Step 1: Google Sheet + Apps Script Backend Setup
1. Ek nayi Google Sheet banayein (ya purani v2.1 Sheet hi reuse kar sakte hain — `Code.gs` automatically missing tabs/columns migrate kar dega!).
2. **Extensions → Apps Script** kholein → `Google_Apps_Script/Code.gs` ka poora code paste karke **Save** karein.
3. Dropdown mein **`setupDatabase`** chunein aur **Run** karein (Permissions allow karein). 10 tabs ban jayenge: `Users`, `Sessions`, `OTPRequests`, `Approvals`, `Groups`, `Messages`, `Calls`, `Statuses`, `Settings`, `DriveUploads`.
4. **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - *(Agar purani deployment update kar rahe hain: Deploy → Manage deployments → Edit → Version: New version → Deploy.)*
5. Mila hua **`/exec`** Web App URL copy kar lein.

---

## 🙈 Step 2: Server URL Users se 100% Hide Karna (`config.js` + GitHub Pages)
1. **`config.js`** kholein aur apna `/exec` URL yahan paste karein:
   ```js
   APPS_SCRIPT_URL: "https://script.google.com/macros/s/APNA_URL_YAHAN/exec",
   ```
2. Isse **normal users ko login screen ya profile mein kahin bhi Server URL nahi dikhega aur na hi wo use edit kar sakte hain!** Sirf logged-in **Admin** ko Admin Panel → **Server URL** tab mein dikhega.
3. `ApnaSuhil_Chat_v3` folder ke **andar wali saari files** (`icons/` folder samet, `Google_Apps_Script/` ko chhodkar) GitHub repository ke root mein upload karein → **Settings → Pages → `main` / `/root` → Save**.
4. *(Optional owner emergency trick: agar `config.js` blank ho to `?admin_setup=1` URL ke end mein lagakar initial connect kar sakte hain.)*

---

## 📱 Step 3: Mobile OTP Login & Admin Approval Setup
1. **Default Flow:** Naya user apna **Naam + 10-digit Mobile Number** daal kar OTP mangata hai → 6-digit OTP verify karta hai → uski screen par **"Admin Approval Pending"** dikhta hai → **Admin ke paas turant approval alert** jata hai (Shield icon par red badge + Approvals tab + system chat alert + optional Email/Telegram) → Admin **✅ Approve** dabate hi user ki screen **apne aap chat mein unlock ho jati hai!**
2. **Real SMS bhejne ke options** (Admin Panel → **OTP & Global** tab):
   - **Zero-Cost Manual Mode (`none` — Default):** Koi paid SMS API nahi chahiye! OTP `OTPRequests` sheet aur Admin Panel → **Approvals** tab mein dikhta hai (saath hi optional free **Admin Email** ya **Telegram Bot Alert** par turant aa jata hai).
   - **Fast2SMS (India) / MSG91 (India):** Apni API key (aur MSG91 Template ID) Admin Panel mein daalte hi real SMS seedha mobile par jane lagta hai *(India mein commercial SMS ke liye provider rules / DLT apply ho sakte hain).*
   - **Custom HTTPS Webhook:** Apne WhatsApp API / n8n / Zapier webhook URL par OTP forward karein.
   - **Testing Toggle:** Sirf testing ke liye `Show OTP inside app` ON kar sakte hain — live launch se pehle OFF rakhein!

---

## ✨ Video Calling Beauty Filter & Pro Options
Video call ke dauran neeche **`✨` button** dabate hi **Beauty Filter & Video Studio** drawer khulta hai:
- **Beauty Presets:** `Off`, `Natural`, `Glow ✨`, `Soft Glam`, `Bright Studio` + live **Intensity Slider (0–100%)**
- **Color / Mood Filters:** `Normal`, `Golden`, `Crisp`, `Cinema`, `Vivid`, `B&W`
- **Studio Frames:** `None`, `Soft Focus`, `Studio Ring`, `Sun Glow`, `Bokeh`
- **Camera Enhancers:** `BG Blur`, `Low-Light Boost`, `Mirror Send`
- **Call Controls:** `Mute`, `Cam On/Off`, `Front/Back Flip`, `Screen Share`, `Snapshot`, `Hold/Pause`, `Local WebM Record`, `Floating Emoji Reactions`, `Minimize to Floating Call Bar`, `Quality (HD 720p / 480p / 360p Saver)`, aur live `Signal Bars + RTT ms`.
- *Note: Strict 4G/5G NAT (Jio/Airtel) par har baar reliable video call connect karne ke liye Admin Panel → **OTP & Global** mein koi free TURN server (jaise Metered/OpenRelay) add karein.*

---

## 🛠️ First Admin Login
- Agar `Code.gs` se **`createDefaultAdmin`** run kiya tha: `Password` tab par `admin` / `Admin@1234` se login karein aur **Profile → Change Password** se turant password badal lein.
- Ya fresh sheet hone par **Admin Setup** tab apne aap dikhega.
- Offline testing ke liye login screen par **`✨ ऑफलाइन डेमो मोड खोलें`** dabayein (Demo OTP = `123456`).

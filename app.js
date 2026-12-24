/**
 * =====================================================================
 * ApnaSuhil Chat v3.0.0 — Fast Client Engine
 * By ApnaSuhil Digital Point © 2026
 * =====================================================================
 * Features:
 *  - Mobile Number + 6-Digit OTP Registration/Login + Pending Approval
 *    Auto-Unlock (Server URL completely hidden from normal users!)
 *  - Map-indexed O(1) message cache + DocumentFragment batch rendering
 *  - 1-to-1 + Group Chat + Broadcast + 24h Status Stories
 *  - Beauty Filter & Pro Video Calling (Screen Share, Reactions, Hold,
 *    Snapshot, Local Record, Quality Switch, Signal Bars, Floating Bar)
 *  - Profile DP, Voice Note Speed Player, Slash Quick Replies, Edit/Pin
 *    Messages, App Lock PIN, Cross-Device Theme Sync, Backup Restore
 */
(function () {
  "use strict";

  const CFG = window.APP_CONFIG || {};
  const LS = {
    ADMIN_URL_OVERRIDE: "asc3_admin_server_url",
    TOKEN: "asc3_token",
    USER: "asc3_user",
    THEME: "asc3_theme",
    LANG: "asc3_lang",
    MUTE: "asc3_muted",
    DEMO: "asc3_demo",
    SETTINGS: "asc3_settings",
    PENDING: "asc3_pending",
    PIN_HASH: "asc3_pin_hash",
    QR: "asc3_quick_replies",
    CHAT_META: "asc3_chat_meta",
    DELETED_LOCAL: "asc3_deleted_local"
  };

  const THEME_PRESETS = [
    { id: "crystal-light", name: "Crystal Light", sub: "iOS Liquid Glass", surface: "light", previewBg: "linear-gradient(135deg,#d4f7ef,#e3efff,#f2ebff)", vars: { accent:"#0d9488", accent2:"#0284c7", bubbleOut:"#ccfbf1", bubbleOutText:"#042f2e", bubbleIn:"#ffffff", bubbleInText:"#0f172a", bg1:"#d4f7ef", bg2:"#e3efff", bg3:"#f2ebff", blur:24, alpha:66, radius:18, wpOpacity:18, wpDim:0, pattern:"doodles" } },
    { id: "emerald-dark", name: "Emerald Dark", sub: "Deep Mint Glass", surface: "dark", previewBg: "linear-gradient(135deg,#041d1c,#062630,#091826)", vars: { accent:"#10b981", accent2:"#06b6d4", bubbleOut:"#065f46", bubbleOutText:"#ecfdf5", bubbleIn:"#0f2a2e", bubbleInText:"#e2f5f0", bg1:"#041d1c", bg2:"#062630", bg3:"#091826", blur:24, alpha:62, radius:18, wpOpacity:14, wpDim:0, pattern:"doodles" } },
    { id: "sunset-glass", name: "Sunset Glass", sub: "Coral & Amber Glow", surface: "light", previewBg: "linear-gradient(135deg,#ffedd5,#fce7f3,#e0e7ff)", vars: { accent:"#ea580c", accent2:"#db2777", bubbleOut:"#ffedd5", bubbleOutText:"#431407", bubbleIn:"#ffffff", bubbleInText:"#2e1026", bg1:"#ffedd5", bg2:"#fce7f3", bg3:"#e0e7ff", blur:24, alpha:64, radius:20, wpOpacity:16, wpDim:0, pattern:"bokeh" } },
    { id: "ocean-breeze", name: "Ocean Breeze", sub: "Deep Sapphire", surface: "dark", previewBg: "linear-gradient(135deg,#08203e,#0c3558,#102a43)", vars: { accent:"#0ea5e9", accent2:"#14b8a6", bubbleOut:"#0369a1", bubbleOutText:"#f0f9ff", bubbleIn:"#0f2d52", bubbleInText:"#e0f2fe", bg1:"#08203e", bg2:"#0c3558", bg3:"#102a43", blur:24, alpha:62, radius:18, wpOpacity:16, wpDim:0, pattern:"waves" } },
    { id: "midnight-amoled", name: "Midnight AMOLED", sub: "Pure Black Saver", surface: "dark", previewBg: "linear-gradient(135deg,#000,#05070a,#0c1522)", vars: { accent:"#06b6d4", accent2:"#10b981", bubbleOut:"#0e4f5c", bubbleOutText:"#ecfeff", bubbleIn:"#181e2a", bubbleInText:"#e2e8f0", bg1:"#000000", bg2:"#05070a", bg3:"#090c12", blur:20, alpha:74, radius:18, wpOpacity:10, wpDim:0, pattern:"dots" } },
    { id: "royal-violet", name: "Royal Violet", sub: "Aurora Purple", surface: "dark", previewBg: "linear-gradient(135deg,#160c2e,#24124a,#101738)", vars: { accent:"#a855f7", accent2:"#ec4899", bubbleOut:"#6d28d9", bubbleOutText:"#faf5ff", bubbleIn:"#2d1c54", bubbleInText:"#f3e8ff", bg1:"#160c2e", bg2:"#24124a", bg3:"#101738", blur:26, alpha:62, radius:20, wpOpacity:16, wpDim:0, pattern:"bokeh" } },
    { id: "rose-pearl", name: "Rose Pearl", sub: "Blush Champagne", surface: "light", previewBg: "linear-gradient(135deg,#fff1f2,#fdf2f8,#f5f3ff)", vars: { accent:"#e11d48", accent2:"#c026d3", bubbleOut:"#ffe4e6", bubbleOutText:"#4c0519", bubbleIn:"#ffffff", bubbleInText:"#3b0f22", bg1:"#fff1f2", bg2:"#fdf2f8", bg3:"#f5f3ff", blur:24, alpha:72, radius:20, wpOpacity:14, wpDim:0, pattern:"dots" } },
    { id: "whatsapp-classic", name: "Classic Green", sub: "Familiar Chat Look", surface: "light", previewBg: "linear-gradient(135deg,#efeae2,#e5ddd5,#d9e6df)", vars: { accent:"#00a884", accent2:"#128c7e", bubbleOut:"#d9fdd3", bubbleOutText:"#111b21", bubbleIn:"#ffffff", bubbleInText:"#111b21", bg1:"#efeae2", bg2:"#e5ddd5", bg3:"#d9e6df", blur:8, alpha:92, radius:12, wpOpacity:22, wpDim:0, pattern:"doodles" } }
  ];

  const ACCENT_SWATCHES = [
    ["#0d9488","#0284c7"], ["#10b981","#059669"], ["#2563eb","#06b6d4"],
    ["#7c3aed","#ec4899"], ["#ea580c","#f59e0b"], ["#e11d48","#f43f5e"],
    ["#00a884","#128c7e"], ["#4f46e5","#0ea5e9"]
  ];

  const TAG_COLORS = { Repair: "#ea580c", CSC: "#0284c7", VIP: "#7c3aed", Friend: "#10b981", Due: "#ef4444" };
  const STORY_BGS = [
    "linear-gradient(135deg,#0d9488,#0284c7)",
    "linear-gradient(135deg,#7c3aed,#ec4899)",
    "linear-gradient(135deg,#ea580c,#f59e0b)",
    "linear-gradient(135deg,#111827,#0f766e)",
    "linear-gradient(135deg,#be123c,#fb7185)"
  ];
  const FONT_STACKS = {
    system: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Devanagari", "Roboto", sans-serif',
    rounded: 'ui-rounded, "SF Pro Rounded", "Quicksand", "Nunito", "Noto Sans Devanagari", sans-serif',
    clean: '"Inter", "Segoe UI", "Helvetica Neue", "Noto Sans Devanagari", Arial, sans-serif',
    serif: 'Georgia, "Noto Serif Devanagari", "Times New Roman", serif',
    mono: 'ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace'
  };
  const AVATAR_COLORS = ["#0d9488","#0284c7","#7c3aed","#db2777","#ea580c","#16a34a","#4f46e5","#0891b2","#b45309","#be123c"];
  const EMOJIS = {
    "😀": ["😀","😃","😄","😁","😆","😅","🤣","😂","🙂","😉","😊","😇","🥰","😍","😘","😋","😜","😎","🤩","🥳","🤔","🤗","😌","😮","😢","😭","😡","🙏","🤝","👍","👎","👏","🙌","👌","✌️","💪","❤️","💛","💚","💙","💜","💯","🔥","✨","🎉","🎁","🌹","⭐","☀️","🌙"],
    "💼": ["📱","💻","🖥️","🖨️","📷","📹","🎤","📞","📄","📝","📊","📁","📌","📎","🔒","🔑","✅","❌","⚠️","🔔","⏰","📅","📍","🏠","🏪","💳","💰","🧾","📦","⚡","🔧","⚙️","🛡️","🌐","💬","📢"],
    "☕": ["☕","🍵","🥤","🍕","🍔","🍟","🍜","🍛","🍚","🥗","🍰","🍫","🍦","🍎","🥭","🍌","🍉","🍇","🎂","🥂"]
  };

  const I18N = {
    hi: {
      secureVerified: "प्राइवेट और वेरिफाइड", tabOtpLogin: "📱 Mobile OTP", tabPassLogin: "🔑 Password",
      firstSetup: "Admin Setup", yourName: "आपका नाम (नए यूज़र के लिए)", mobileNumber: "मोबाइल नंबर (10 अंक)",
      sendOtpBtn: "OTP भेजें →", enterOtp: "6-अंकों का OTP डालें", verifyOtpBtn: "✓ OTP Verify & Login",
      username: "यूज़रनेम या मोबाइल", password: "पासवर्ड", loginBtn: "लॉगिन करें",
      fullName: "पूरा नाम (Admin)", phoneOptional: "मोबाइल", passwordMin: "पासवर्ड (min 4)",
      createAdminBtn: "Admin अकाउंट बनाएं", pendingTitle: "Admin Approval Pending",
      pendingDesc: "आपका OTP verify हो गया है! Admin के पास approval message भेज दिया गया है। जैसे ही Admin Approve करेंगे, यह स्क्रीन अपने आप चैट में खुल जाएगी।",
      orPreview: "या तुरंत टेस्ट करें", demoBtn: "✨ ऑफलाइन डेमो मोड खोलें",
      searchPh: "चैट, ग्रुप या दोस्त खोजें...", searchChatPh: "इस चैट में खोजें...",
      tabChats: "चैट्स", tabStatus: "स्टेटस", tabContacts: "दोस्त", tabCalls: "कॉल्स", tabStarred: "स्टार",
      welcomeSub: "चैट शुरू करने के लिए बाईं ओर से किसी दोस्त, क्लाइंट या ग्रुप को चुनें। सभी मैसेज ऑनलाइन और ऑफलाइन दोनों में तेज़ और सुरक्षित सिंक होते हैं।",
      msgPh: "मैसेज लिखें या / type karein...", online: "ऑनलाइन", offline: "ऑफलाइन",
      typing: "टाइप कर रहा है...", lastSeen: "लास्ट सीन", today: "आज", yesterday: "कल",
      deletedMsg: "🚫 यह मैसेज डिलीट किया गया है"
    },
    en: {
      secureVerified: "Private & Verified", tabOtpLogin: "📱 Mobile OTP", tabPassLogin: "🔑 Password",
      firstSetup: "Admin Setup", yourName: "Your Name (New users)", mobileNumber: "Mobile Number (10 digits)",
      sendOtpBtn: "Send OTP →", enterOtp: "Enter 6-digit OTP", verifyOtpBtn: "✓ Verify OTP & Login",
      username: "Username or Mobile", password: "Password", loginBtn: "Sign In",
      fullName: "Full Name (Admin)", phoneOptional: "Phone", passwordMin: "Password (min 4)",
      createAdminBtn: "Create Admin Account", pendingTitle: "Admin Approval Pending",
      pendingDesc: "Your OTP is verified! An approval message has been sent to the Admin. As soon as Admin approves, chat unlocks automatically.",
      orPreview: "Or preview right now", demoBtn: "✨ Open Offline Demo Mode",
      searchPh: "Search chats, groups or friends...", searchChatPh: "Search in this chat...",
      tabChats: "Chats", tabStatus: "Status", tabContacts: "Contacts", tabCalls: "Calls", tabStarred: "Starred",
      welcomeSub: "Pick any friend, client, or group from the left panel to start chatting. Messages stay saved offline and sync smoothly online.",
      msgPh: "Type a message or / for templates...", online: "Online", offline: "Offline",
      typing: "typing...", lastSeen: "Last seen", today: "Today", yesterday: "Yesterday",
      deletedMsg: "🚫 This message was deleted"
    }
  };

  // ---------------- State & Fast Indexed Cache ----------------
  const state = {
    lang: localStorage.getItem(LS.LANG) || CFG.DEFAULT_LANG || "hi",
    // IMPORTANT: Normal users ALWAYS use CFG.APPS_SCRIPT_URL. Override only saved/used by Owner/Admin.
    serverUrl: (CFG.APPS_SCRIPT_URL || localStorage.getItem(LS.ADMIN_URL_OVERRIDE) || "").trim(),
    token: localStorage.getItem(LS.TOKEN) || "",
    isDemo: localStorage.getItem(LS.DEMO) === "1",
    me: safeParse(localStorage.getItem(LS.USER), null),
    settings: safeParse(localStorage.getItem(LS.SETTINGS), {
      AppName: CFG.APP_NAME || "ApnaSuhil Chat",
      BrandTagline: "Private Chat · Files · Beauty Video Calls",
      AllowUserToUser: true, MaxUploadMB: CFG.MAX_UPLOAD_MB || 8, PollingMs: CFG.SYNC_INTERVAL_MS || 2200
    }),
    pendingApproval: safeParse(localStorage.getItem(LS.PENDING), null),
    muted: localStorage.getItem(LS.MUTE) === "1",
    users: [],
    groups: [],
    messages: [],
    msgById: new Map(),
    chatIndex: new Map(), // O(1) lookup: chatKey -> Message[]
    statuses: [],
    calls: [],
    outbox: [],
    pendingApprovalsCount: 0,
    demoApprovals: [],
    demoOtps: [],
    activeTab: "chats",
    chatFilter: "all",
    activePeerId: null, // for 1-to-1
    activeGroupId: null, // for group
    replyTo: null,
    editingMsgId: null,
    ctxMsgId: null,
    forwardMsgId: null,
    sidebarQuery: "",
    chatSearchQuery: "",
    lastSyncTime: "",
    syncTimer: null,
    approvalPollTimer: null,
    syncing: false,
    flushing: false,
    typingTimer: null,
    lastTypingSent: 0,
    drafts: {},
    chatMeta: safeParse(localStorage.getItem(LS.CHAT_META), {}), // { key: { pinned, archived, muted, disappearDays } }
    deletedLocal: new Set(safeParse(localStorage.getItem(LS.DELETED_LOCAL), [])),
    quickReplies: safeParse(localStorage.getItem(LS.QR), CFG.DEFAULT_QUICK_REPLIES || []),
    lastSeenCallIds: new Set(),
    seenFirstUnreadChatKey: null,
    mediaRecorder: null, recChunks: [], recTimer: null, recStart: 0, recCanceled: false,
    camStream: null, camFacing: "user", camBlob: null,
    deferredInstallPrompt: null,
    theme: null,
    customWallpaperUrl: null,
    blobAudioCache: new Map(),
    audioCtx: null,
    statusBg: STORY_BGS[0],
    storyTimer: null,
    currentStoryId: null,
    pinBuffer: "",
    pinUnlocked: false,
    otpPhoneFull: "",
    otpResendTimer: null,
    videoFx: null,
    callEngine: null,
    currentMediaTab: "photos",
    renderLimit: 80
  };

  const $ = (id) => document.getElementById(id);
  const t = (k) => (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;
  function safeParse(r, f) { try { return r ? JSON.parse(r) : f; } catch (_) { return f; } }
  function esc(s) { return String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
  function linkify(safe) { return safe.replace(/(https?:\/\/[^\s<]+)/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`); }
  function chatKey(a, b) { return [String(a), String(b)].sort().join("__"); }
  function activeKey() { return state.activeGroupId ? ("grp_" + state.activeGroupId) : (state.activePeerId && state.me ? chatKey(state.me.userId, state.activePeerId) : ""); }
  function uid(p = "id") { return p + "_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
  function formatBytes(b) { const n = Number(b || 0); if (!n) return "File"; return n < 1024 ? n + " B" : (n < 1048576 ? (n/1024).toFixed(1) + " KB" : (n/1048576).toFixed(2) + " MB"); }
  function formatTime(iso) { if (!iso) return ""; const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleTimeString(state.lang === "hi" ? "hi-IN" : "en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }); }
  function formatDuration(s) { const n = Math.max(0, Math.round(Number(s || 0))); return String(Math.floor(n/60)).padStart(2,"0") + ":" + String(n%60).padStart(2,"0"); }
  function formatDateLabel(iso) {
    const d = new Date(iso), now = new Date();
    if (d.toDateString() === now.toDateString()) return t("today");
    if (d.toDateString() === new Date(now.getTime() - 86400000).toDateString()) return t("yesterday");
    return d.toLocaleDateString(state.lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
  function getPeer(id) { return state.users.find(u => u.userId === id) || null; }
  function getGroup(id) { return state.groups.find(g => g.groupId === id) || null; }
  function getMeta(k) { return state.chatMeta[k] || {}; }
  function saveMeta() { localStorage.setItem(LS.CHAT_META, JSON.stringify(state.chatMeta)); }
  function isChatMuted(k) { return !!getMeta(k).muted; }
  function isBlocked(uidVal) { return state.me && Array.isArray(state.me.blocked) && state.me.blocked.includes(uidVal); }
  function formatLastSeen(u) {
    if (!u) return t("offline");
    if (u.isTyping) return t("typing");
    if (u.isOnline) return t("online");
    if (!u.lastSeen) return t("offline");
    const d = new Date(u.lastSeen);
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 60) return t("lastSeen") + " just now";
    if (diff < 3600) return t("lastSeen") + " " + Math.floor(diff/60) + "m ago";
    if (d.toDateString() === new Date().toDateString()) return t("lastSeen") + " " + t("today") + " " + formatTime(u.lastSeen);
    return t("lastSeen") + " " + d.toLocaleDateString("en-IN", { day:"numeric", month:"short" });
  }

  function toast(msg, kind = "") {
    const w = $("toast-wrap"); if (!w) return;
    const el = document.createElement("div");
    el.className = "toast" + (kind ? " " + kind : "");
    el.textContent = msg;
    w.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity 0.25s"; setTimeout(() => el.remove(), 260); }, 2900);
  }

  function playChime(type = "msg", chatKeyVal = "") {
    if (state.muted || (chatKeyVal && isChatMuted(chatKeyVal))) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!state.audioCtx) state.audioCtx = new AC();
      if (state.audioCtx.state === "suspended") state.audioCtx.resume().catch(() => {});
      const ctx = state.audioCtx, osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(type === "send" ? 560 : (type === "alert" ? 880 : 698), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(type === "send" ? 740 : 1046, ctx.currentTime + 0.08);
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(type === "send" ? 0.035 : 0.075, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.22);
    } catch (_) {}
  }

  function notifyIncoming(title, body) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    if (document.visibilityState === "visible" && document.hasFocus()) return;
    try { new Notification(title, { body, icon: "./icons/icon-192.png" }); } catch (_) {}
  }

  function renderAvatarHtml(user, extra = "", showOnline = false, ring = false) {
    if (!user) return "?";
    const init = (user.name || user.username || "?").trim().charAt(0).toUpperCase();
    const inner = user.avatarUrl ? `<img src="${esc(user.avatarUrl)}" alt="" onerror="this.remove();">` : esc(init);
    const dot = showOnline ? `<span class="online-badge ${user.isOnline ? "" : "off"}"></span>` : "";
    return `<div class="avatar ${extra} ${ring ? "status-ring" : ""}" style="background:${esc(user.avatarColor || "#0d9488")};">${inner}${dot}</div>`;
  }

  function setAvatarEl(el, obj, showOnline = false) {
    if (!el || !obj) return;
    el.style.background = obj.avatarColor || "#0d9488";
    const init = (obj.name || obj.username || "?").trim().charAt(0).toUpperCase();
    el.innerHTML = (obj.avatarUrl ? `<img src="${esc(obj.avatarUrl)}" alt="" onerror="this.remove();">` : esc(init)) +
      (showOnline ? `<span class="online-badge ${obj.isOnline ? "" : "off"}"></span>` : "");
  }

  // O(1) Message Index Helpers
  function rebuildChatIndex() {
    state.msgById.clear();
    state.chatIndex.clear();
    state.messages.forEach((m) => {
      if (state.deletedLocal.has(m.msgId)) return;
      state.msgById.set(m.msgId, m);
      if (!state.chatIndex.has(m.chatKey)) state.chatIndex.set(m.chatKey, []);
      state.chatIndex.get(m.chatKey).push(m);
    });
  }

  function upsertMessages(list) {
    if (!Array.isArray(list) || !list.length) return { added: [], updated: false };
    const added = [];
    let updated = false;
    list.forEach((m) => {
      if (!m || !m.msgId || state.deletedLocal.has(m.msgId)) return;
      const ex = state.msgById.get(m.msgId);
      if (!ex) {
        state.messages.push(m);
        added.push(m);
        updated = true;
      } else if (
        ex.pending || ex.updatedAt !== m.updatedAt || ex.deletedForAll !== m.deletedForAll ||
        ex.editedAt !== m.editedAt || ex.isPinned !== m.isPinned ||
        JSON.stringify(ex.readBy) !== JSON.stringify(m.readBy) ||
        JSON.stringify(ex.reactions) !== JSON.stringify(m.reactions) ||
        JSON.stringify(ex.starredBy) !== JSON.stringify(m.starredBy)
      ) {
        Object.assign(ex, m, { pending: false });
        updated = true;
      }
    });
    if (updated) {
      state.messages.sort((a, b) => Date.parse(a.createdAt || 0) - Date.parse(b.createdAt || 0));
      rebuildChatIndex();
    }
    return { added, updated };
  }

  // ---------------- Theme Studio ----------------
  function defaultTheme(pid) {
    const p = THEME_PRESETS.find(x => x.id === pid) || THEME_PRESETS[0];
    return Object.assign({ presetId: p.id, surface: "auto", fontSize: 14.5, fontKey: "system" }, p.vars);
  }
  async function loadTheme() {
    const saved = safeParse(localStorage.getItem(LS.THEME), null);
    state.theme = Object.assign(defaultTheme(CFG.DEFAULT_THEME), saved || {});
    state.customWallpaperUrl = await window.ChatDB.kvGet("customWallpaper", null);
    applyTheme(state.theme, false);
    buildThemeStudioUI();
  }
  function hexToRgba(hex, a) {
    const h = String(hex || "#0d9488").replace("#", "");
    const f = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
    const n = parseInt(f, 16);
    return isNaN(n) ? `rgba(13,148,136,${a})` : `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`;
  }
  function applyTheme(cfg, persist = true) {
    state.theme = cfg;
    document.documentElement.setAttribute("data-theme", cfg.presetId || "crystal-light");
    document.body.classList.remove("surface-dark", "surface-light");
    if (cfg.surface === "dark") document.body.classList.add("surface-dark");
    else if (cfg.surface === "light") document.body.classList.add("surface-light");
    const s = document.documentElement.style;
    s.setProperty("--accent", cfg.accent); s.setProperty("--accent-2", cfg.accent2);
    s.setProperty("--accent-soft", hexToRgba(cfg.accent, 0.16));
    s.setProperty("--bubble-out", cfg.bubbleOut); s.setProperty("--bubble-out-text", cfg.bubbleOutText);
    s.setProperty("--bubble-in", cfg.bubbleIn); s.setProperty("--bubble-in-text", cfg.bubbleInText);
    s.setProperty("--bg-1", cfg.bg1); s.setProperty("--bg-2", cfg.bg2); s.setProperty("--bg-3", cfg.bg3);
    s.setProperty("--glass-blur", cfg.blur + "px");
    s.setProperty("--glass-alpha", (cfg.alpha / 100).toFixed(2));
    s.setProperty("--glass-strong-alpha", Math.min(0.98, (cfg.alpha + 20) / 100).toFixed(2));
    s.setProperty("--bubble-radius", cfg.radius + "px");
    s.setProperty("--msg-font-size", cfg.fontSize + "px");
    s.setProperty("--app-font", FONT_STACKS[cfg.fontKey] || FONT_STACKS.system);
    s.setProperty("--wp-opacity", (cfg.wpOpacity / 100).toFixed(2));
    s.setProperty("--wp-dim", (cfg.wpDim / 100).toFixed(2));
    s.setProperty("--wp-image", state.customWallpaperUrl ? `url("${state.customWallpaperUrl}")` : "none");
    if ($("wallpaper-pattern")) $("wallpaper-pattern").setAttribute("data-pattern", cfg.pattern || "none");
    if ($("meta-theme-color")) $("meta-theme-color").setAttribute("content", cfg.accent);
    if (persist) localStorage.setItem(LS.THEME, JSON.stringify(cfg));
    syncThemeInputs();
  }
  function syncThemeInputs() {
    const c = state.theme; if (!c) return;
    const sv = (id, v) => { if ($(id)) $(id).value = v; };
    sv("cust-accent", c.accent); sv("cust-accent2", c.accent2);
    sv("cust-bubble-out", c.bubbleOut); sv("cust-bubble-out-text", c.bubbleOutText);
    sv("cust-bubble-in", c.bubbleIn); sv("cust-bubble-in-text", c.bubbleInText);
    sv("cust-bg1", c.bg1); sv("cust-bg2", c.bg2); sv("cust-bg3", c.bg3);
    sv("cust-surface", c.surface || "auto"); sv("cust-wp-opacity", c.wpOpacity); sv("cust-wp-dim", c.wpDim);
    sv("cust-blur", c.blur); sv("cust-alpha", c.alpha); sv("cust-radius", c.radius);
    sv("cust-fontsize", c.fontSize); sv("cust-font", c.fontKey || "system");
    if ($("val-wp-opacity")) $("val-wp-opacity").textContent = c.wpOpacity + "%";
    if ($("val-wp-dim")) $("val-wp-dim").textContent = c.wpDim + "%";
    if ($("val-blur")) $("val-blur").textContent = c.blur + "px";
    if ($("val-alpha")) $("val-alpha").textContent = c.alpha + "%";
    if ($("val-radius")) $("val-radius").textContent = c.radius + "px";
    if ($("val-fontsize")) $("val-fontsize").textContent = c.fontSize + "px";
    document.querySelectorAll("#theme-presets-grid .theme-card").forEach(el => el.classList.toggle("active", el.dataset.preset === c.presetId));
    document.querySelectorAll("#pattern-chips .pattern-chip").forEach(el => el.classList.toggle("active", el.dataset.pattern === c.pattern));
  }
  function buildThemeStudioUI() {
    const g = $("theme-presets-grid");
    if (g) {
      g.innerHTML = THEME_PRESETS.map(p => `<button type="button" class="theme-card" data-preset="${p.id}">
        <div class="theme-swatch-preview" style="background:${p.previewBg};"><span class="swatch-bub" style="background:${p.vars.bubbleIn};"></span><span class="swatch-bub out" style="background:${p.vars.bubbleOut};border:1px solid ${p.vars.accent};"></span></div>
        <div class="theme-card-name">${esc(p.name)}</div><div class="theme-card-sub">${esc(p.sub)}</div></button>`).join("");
      g.querySelectorAll(".theme-card").forEach(b => b.addEventListener("click", () => { applyTheme(defaultTheme(b.dataset.preset), true); toast("Theme applied!", "ok"); }));
    }
    const sw = $("accent-swatches");
    if (sw) {
      sw.innerHTML = ACCENT_SWATCHES.map(([a, b]) => `<button type="button" class="q-swatch" data-c1="${a}" data-c2="${b}" style="background:linear-gradient(135deg,${a},${b});"></button>`).join("");
      sw.querySelectorAll(".q-swatch").forEach(b => b.addEventListener("click", () => applyTheme(Object.assign({}, state.theme, { accent: b.dataset.c1, accent2: b.dataset.c2 }), true)));
    }
    syncThemeInputs();
  }

  // ---------------- App Lock PIN (SHA-256) ----------------
  async function hashPin(pin) {
    const raw = "asc3_pin::" + String(pin);
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    let h = 0; for (let i = 0; i < raw.length; i++) h = ((h << 5) - h) + raw.charCodeAt(i);
    return String(h);
  }
  function checkPinLock() {
    const hasPin = !!localStorage.getItem(LS.PIN_HASH);
    if (hasPin && !state.pinUnlocked && state.me) {
      state.pinBuffer = "";
      updatePinDots();
      $("pin-lock-overlay").classList.remove("hidden");
    } else {
      $("pin-lock-overlay").classList.add("hidden");
    }
  }
  function updatePinDots() {
    document.querySelectorAll("#pin-dots .pin-dot").forEach((d, i) => d.classList.toggle("filled", i < state.pinBuffer.length));
  }

  // ---------------- Language ----------------
  function applyLang() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => el.setAttribute("placeholder", t(el.dataset.i18nPh)));
    const nextLbl = state.lang === "hi" ? "EN" : "हिं";
    if ($("btn-auth-lang")) $("btn-auth-lang").textContent = nextLbl;
    if ($("btn-toggle-lang")) $("btn-toggle-lang").textContent = nextLbl;
    if ($("btn-toggle-sound")) $("btn-toggle-sound").textContent = state.muted ? "🔕" : "🔔";
    renderSidebar();
    if (activeKey()) renderChatHeader();
  }

  // ---------------- API Client ----------------
  async function api(payload, overrideUrl) {
    const url = (overrideUrl || state.serverUrl || "").trim();
    if (!url) throw new Error("Service abhi configure nahi hai. Admin se sampark karein.");
    const body = Object.assign({}, payload);
    if (state.token && !body.token) body.token = state.token;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 35000);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(body),
        redirect: "follow",
        signal: ctrl.signal
      });
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch (_) { throw new Error("Server response error."); }
      if (data && data.error && String(data.error).startsWith("UNAUTHORIZED")) {
        toast("Session expired. Login again.", "err");
        doLocalLogout();
      }
      return data;
    } finally { clearTimeout(timer); }
  }

  async function pingServerSilent() {
    if (!state.serverUrl) return null;
    try {
      const r = await fetch(state.serverUrl + (state.serverUrl.includes("?") ? "&" : "?") + "action=ping", { redirect: "follow" });
      const data = await r.json();
      if (data && data.ok) {
        if (data.appName) $("auth-app-name").textContent = data.appName;
        if (data.brandTagline) $("auth-tagline").textContent = data.brandTagline;
        // Show first-time Admin Setup tab ONLY when DB has 0 admins
        if (!data.initialized) {
          $("tab-setup").classList.remove("hidden");
          switchAuthTab("setup");
        }
        return data;
      }
    } catch (_) {}
    return null;
  }

  // ---------------- Video FX & Ultra-Fast Call Engine ----------------
  function initVideoAndCalls() {
    state.videoFx = new window.VideoFXEngine();
    state.callEngine = new window.CallEngine({
      api: (p) => api(p),
      videoFx: state.videoFx,
      isDemo: () => state.isDemo,
      getIceServers: () => {
        const list = (CFG.DEFAULT_STUN_SERVERS || [{ urls: "stun:stun.l.google.com:19302" }]).slice();
        if (state.settings && state.settings.TurnUrl) {
          const entry = { urls: state.settings.TurnUrl };
          if (state.settings.TurnUser) entry.username = state.settings.TurnUser;
          if (state.settings.TurnPass) entry.credential = state.settings.TurnPass;
          list.push(entry);
        }
        return list;
      },
      onStateChange: handleCallState,
      onReaction: spawnFloatingReaction,
      onError: (msg) => toast(msg, "err"),
      onEnded: (info) => {
        if (state.isDemo && info && info.peerUser) {
          const msg = {
            msgId: uid("call"), chatKey: chatKey(state.me.userId, info.peerUser.userId),
            senderId: state.me.userId, receiverId: info.peerUser.userId,
            msgType: "call_log", content: `${info.callType === "video" ? "Video call" : "Voice call"} · ${formatDuration(info.durationSec)}`,
            fileName: info.callType, fileMime: "ended", reactions: {}, starredBy: [],
            readBy: [state.me.userId, info.peerUser.userId], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
          };
          upsertMessages([msg]);
          state.calls.unshift({ callId: msg.msgId, callerId: state.me.userId, callerName: state.me.name, receiverId: info.peerUser.userId, callType: info.callType, status: "ended", durationSec: info.durationSec, createdAt: msg.createdAt });
          renderSidebar();
          if (state.activePeerId === info.peerUser.userId) renderMessages(true);
        }
      }
    });
    state.callEngine.attachMediaElements({
      localVideo: $("local-video"), remoteVideo: $("remote-video"), remoteAudio: $("remote-audio")
    });
  }

  function handleCallState(st) {
    const ov = $("call-overlay"), mini = $("mini-call-bar");
    if (st.status === "idle") {
      ov.classList.add("hidden"); mini.classList.add("hidden");
      $("fx-drawer").classList.add("hidden");
      return;
    }
    if (st.isMinimized) {
      ov.classList.add("hidden");
      mini.classList.remove("hidden");
      $("mini-call-text").textContent = `${st.peerUser ? st.peerUser.name : "Call"} · ${st.status === "connected" ? formatDuration(st.durationSec) : st.status}`;
    } else {
      mini.classList.add("hidden");
      ov.classList.remove("hidden");
    }

    const peer = st.peerUser || { name: "Caller", avatarColor: "#0d9488" };
    $("call-type-badge").textContent = st.isHold ? "CALL ON HOLD" : (st.callType === "video" ? "VIDEO CALL" : "VOICE CALL");
    setAvatarEl($("call-avatar"), peer, false);
    $("call-peer-name").textContent = peer.name;
    $("call-status-text").textContent = st.status === "connecting" ? "Connecting fast..." :
      (st.status === "ringing" ? (st.direction === "incoming" ? "Incoming call..." : "Ringing...") :
      (st.status === "connected" ? (st.isHold ? "Paused · " : "") + formatDuration(st.durationSec) : "Ended"));

    const isVideo = st.callType === "video";
    $("remote-video").classList.toggle("hidden", !isVideo || st.status !== "connected");
    $("local-video").classList.toggle("hidden", !isVideo);
    $("call-top-card").style.opacity = (isVideo && st.status === "connected") ? "0.68" : "1";
    $("call-rec-badge").classList.toggle("hidden", !st.isRecording);
    $("call-sig-bars").className = "sig-bars " + (st.signalQuality || "good");
    $("call-quality-text").textContent = isVideo ? (st.quality === "hd" ? "HD" : (st.quality === "saver" ? "360p" : "480p")) : "Voice";
    $("call-rtt-text").textContent = st.rttMs ? `${st.rttMs}ms` : "";

    const inc = st.status === "ringing" && st.direction === "incoming";
    $("call-incoming-actions").classList.toggle("hidden", !inc);
    $("call-active-actions").classList.toggle("hidden", inc);
    $("call-react-strip").classList.toggle("hidden", st.status !== "connected");

    $("btn-call-mute").classList.toggle("active", !!st.isMuted);
    $("btn-call-cam").classList.toggle("active", !!st.isCamOff);
    $("btn-call-hold").classList.toggle("active", !!st.isHold);
    $("btn-call-screen").classList.toggle("active", !!st.isScreenSharing);
    $("btn-call-record").classList.toggle("active", !!st.isRecording);
    ["btn-call-cam", "btn-call-fx", "btn-call-flip", "btn-call-screen", "btn-call-snap"].forEach(id => $(id).classList.toggle("hidden", !isVideo));
  }

  function spawnFloatingReaction(emoji) {
    const stage = $("call-reactions-stage"); if (!stage) return;
    const el = document.createElement("div");
    el.className = "floating-react";
    el.textContent = emoji;
    el.style.left = (15 + Math.random() * 68) + "%";
    stage.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  // ---------------- Demo Mode (Tests OTP + Approval + Groups + Beauty Video!) ----------------
  function enterDemoMode() {
    state.isDemo = true;
    localStorage.setItem(LS.DEMO, "1");
    const now = Date.now();
    state.me = { userId: "demo_admin", name: "Suhil Kumar", username: "admin", role: "admin", avatarColor: "#0d9488", phone: "+919876543210", bio: "ApnaSuhil Digital Point · Admin", isOnline: true, blocked: [], active: true };
    state.users = [
      { userId: "demo_rahul", name: "Rahul Sharma", username: "rahul", role: "user", avatarColor: "#0284c7", phone: "+919000111223", bio: "Laptop Service", tag: "Repair", isOnline: true, lastSeen: new Date(now).toISOString(), allowChatWithAll: true, active: true },
      { userId: "demo_priya", name: "Priya Verma", username: "priya", role: "user", avatarColor: "#db2777", phone: "+919000222334", bio: "CSC Client", tag: "CSC", isOnline: false, lastSeen: new Date(now - 660000).toISOString(), allowChatWithAll: true, active: true },
      { userId: "demo_amit", name: "Amit Gupta", username: "amit", role: "user", avatarColor: "#ea580c", phone: "+919000333445", bio: "VIP Partner", tag: "VIP", isOnline: true, lastSeen: new Date(now).toISOString(), allowChatWithAll: true, active: true }
    ];
    state.groups = [
      { groupId: "grp_shop", name: "ApnaSuhil Shop Team", avatarColor: "#7c3aed", bio: "Daily updates & repair status", createdBy: "demo_admin", members: ["demo_admin","demo_rahul","demo_amit"], admins: ["demo_admin"], createdAt: new Date(now - 86400000).toISOString() }
    ];
    state.messages = [
      { msgId: "dm_1", chatKey: chatKey("demo_admin","demo_rahul"), senderId: "demo_rahul", receiverId: "demo_admin", msgType: "text", content: "Namaste Suhil bhai! Mera laptop repair complete hua kya?", reactions: { demo_admin: "👍" }, starredBy: [], readBy: ["demo_rahul","demo_admin"], createdAt: new Date(now - 3600000).toISOString(), updatedAt: new Date(now - 3600000).toISOString() },
      { msgId: "dm_2", chatKey: chatKey("demo_admin","demo_rahul"), senderId: "demo_admin", receiverId: "demo_rahul", msgType: "text", content: "Haan Rahul ji, ready hai! Beauty Filter Video Call (📹 → ✨) aur Theme Studio (🎨) try karein.", reactions: {}, starredBy: ["demo_admin"], isPinned: true, readBy: ["demo_admin","demo_rahul"], createdAt: new Date(now - 2900000).toISOString(), updatedAt: new Date(now - 2900000).toISOString() },
      { msgId: "dm_3", chatKey: "grp_grp_shop", senderId: "demo_amit", receiverId: "", groupId: "grp_shop", msgType: "text", content: "Shop open at 11:00 AM today! 📦", reactions: { demo_admin: "🔥" }, starredBy: [], readBy: ["demo_amit","demo_admin"], createdAt: new Date(now - 1400000).toISOString(), updatedAt: new Date(now - 1400000).toISOString() }
    ];
    state.statuses = [
      { statusId: "dst_1", userId: "demo_rahul", userName: "Rahul Sharma", userAvatarColor: "#0284c7", statusType: "text", content: "Aaj ApnaSuhil Digital Point par fast CSC service mil rahi hai! ✨", bgColor: STORY_BGS[0], viewers: ["demo_rahul"], createdAt: new Date(now - 3600000).toISOString(), expiresAt: new Date(now + 82800000).toISOString() }
    ];
    state.calls = [
      { callId: "dc_1", callerId: "demo_amit", callerName: "Amit Gupta", receiverId: "demo_admin", callType: "video", status: "ended", durationSec: 258, createdAt: new Date(now - 900000).toISOString() }
    ];
    state.demoApprovals = [
      { reqId: "dar_1", userId: "demo_new1", name: "Vikas Yadav", phone: "+919811223344", status: "pending", requestedAt: new Date(now - 180000).toISOString() }
    ];
    state.pendingApprovalsCount = 1;
    rebuildChatIndex();
    localStorage.setItem(LS.USER, JSON.stringify(state.me));
    showAppView();
    if (window.innerWidth >= 768) openChat("demo_rahul");
    toast("Demo mode ON! Admin Panel (🛡️) mein pending OTP approval dekhein.", "ok");
  }

  // ---------------- Auth Tabs, OTP Login & Pending Approval ----------------
  function switchAuthTab(tab) {
    $("auth-error").classList.add("hidden");
    $("pending-box").classList.add("hidden");
    $("auth-tabs").classList.remove("hidden");
    $("auth-demo-wrap").classList.remove("hidden");
    $("tab-otp").classList.toggle("active", tab === "otp");
    $("tab-login").classList.toggle("active", tab === "login");
    $("tab-setup").classList.toggle("active", tab === "setup");
    $("form-otp").classList.toggle("hidden", tab !== "otp");
    $("form-login").classList.toggle("hidden", tab !== "login");
    $("form-setup").classList.toggle("hidden", tab !== "setup");
  }

  function showPendingScreen(info) {
    state.pendingApproval = info;
    localStorage.setItem(LS.PENDING, JSON.stringify(info));
    $("auth-view").classList.remove("hidden");
    $("app-view").classList.add("hidden");
    $("auth-tabs").classList.add("hidden");
    $("form-otp").classList.add("hidden");
    $("form-login").classList.add("hidden");
    $("form-setup").classList.add("hidden");
    $("auth-demo-wrap").classList.add("hidden");
    $("auth-error").classList.add("hidden");
    $("pending-box").classList.remove("hidden");
    $("pending-phone-chip").textContent = info.phone || "+91...";
    $("btn-demo-approve-self").classList.toggle("hidden", !info.isDemoPending);
    startApprovalPolling();
  }

  function startApprovalPolling() {
    stopApprovalPolling();
    if (!state.pendingApproval || state.pendingApproval.isDemoPending) return;
    state.approvalPollTimer = setInterval(() => checkApprovalNow(false), 4000);
  }
  function stopApprovalPolling() {
    if (state.approvalPollTimer) { clearInterval(state.approvalPollTimer); state.approvalPollTimer = null; }
  }

  async function checkApprovalNow(showMsg = true) {
    const info = state.pendingApproval;
    if (!info || info.isDemoPending) return;
    try {
      const res = await api({ action: "check_approval_status", approvalToken: info.approvalToken });
      if (!res || !res.ok) return;
      if (res.status === "approved" && res.token) {
        stopApprovalPolling();
        localStorage.removeItem(LS.PENDING);
        state.pendingApproval = null;
        state.isDemo = false;
        state.token = res.token; state.me = res.user; state.settings = res.settings || state.settings;
        localStorage.setItem(LS.TOKEN, res.token);
        localStorage.setItem(LS.USER, JSON.stringify(res.user));
        localStorage.setItem(LS.SETTINGS, JSON.stringify(state.settings));
        await hydrateFromDB();
        showAppView();
        toast("🎉 Admin ne aapka account Approve kar diya! Swagat hai!", "ok");
      } else if (res.status === "rejected") {
        stopApprovalPolling();
        $("pending-msg").textContent = "❌ Request rejected: " + (res.reason || "Contact Admin");
      } else if (showMsg) {
        toast("Abhi approval pending hai, thodi der mein retry karein.");
      }
    } catch (_) {}
  }

  function startOtpCountdown() {
    let sec = 30;
    const btn = $("btn-otp-resend");
    btn.disabled = true;
    clearInterval(state.otpResendTimer);
    btn.textContent = `Resend (${sec}s)`;
    state.otpResendTimer = setInterval(() => {
      sec--;
      if (sec <= 0) {
        clearInterval(state.otpResendTimer);
        btn.disabled = false;
        btn.textContent = "Resend OTP";
      } else {
        btn.textContent = `Resend (${sec}s)`;
      }
    }, 1000);
  }

  // ---------------- App Lifecycle & Sync ----------------
  function showAuthView() {
    $("auth-view").classList.remove("hidden");
    $("app-view").classList.add("hidden");
    stopSync();
    if (state.pendingApproval) showPendingScreen(state.pendingApproval);
  }

  function showAppView() {
    stopApprovalPolling();
    $("auth-view").classList.add("hidden");
    $("app-view").classList.remove("hidden");
    $("welcome-title").textContent = (state.settings && state.settings.AppName) || CFG.APP_NAME || "ApnaSuhil Chat";
    $("footer-brand").textContent = CFG.BRAND_CREDIT || "ApnaSuhil Digital Point © 2026";
    $("btn-admin-panel").classList.toggle("hidden", !state.me || state.me.role !== "admin");
    setAvatarEl($("me-avatar"), state.me, true);
    $("me-name").textContent = state.me ? state.me.name : "User";
    updatePendingBadges();
    updateNetBanner();
    applyLang();
    renderSidebar();
    checkPinLock();
    if (!state.isDemo) {
      startSync();
      flushOutbox();
      if ("Notification" in window && Notification.permission === "default") {
        setTimeout(() => Notification.requestPermission().catch(() => {}), 3500);
      }
    }
  }

  function updatePendingBadges() {
    const isAdm = state.me && state.me.role === "admin";
    const cnt = isAdm ? (state.pendingApprovalsCount || 0) : 0;
    $("admin-pending-badge").textContent = cnt;
    $("admin-pending-badge").classList.toggle("hidden", cnt === 0);
    $("atab-badge").textContent = cnt ? `(${cnt})` : "";
    const banner = $("admin-approval-banner");
    banner.classList.toggle("hidden", cnt === 0);
    if (cnt > 0) $("admin-approval-banner-text").textContent = `🔔 ${cnt} New OTP Approval Request${cnt > 1 ? "s" : ""}!`;
  }

  function updateNetBanner() {
    const b = $("net-banner"), tx = $("net-banner-text"), act = $("btn-banner-action");
    if (state.isDemo) {
      b.className = "net-banner demo";
      tx.textContent = "✨ Offline Demo Mode — Sabhi features test karein";
      act.textContent = "Exit"; act.onclick = doLocalLogout;
      $("me-status-text").textContent = "Demo · Online";
      return;
    }
    if (!navigator.onLine) {
      b.className = "net-banner"; tx.textContent = `📴 Offline (${state.outbox.length} queued)`;
      act.textContent = "Retry"; act.onclick = () => { flushOutbox(); syncNow(); };
      $("me-net-dot").className = "status-dot"; $("me-status-text").textContent = t("offline");
    } else if (state.outbox.length > 0) {
      b.className = "net-banner"; tx.textContent = `⏳ Sending ${state.outbox.length}...`;
      act.textContent = "Send"; act.onclick = flushOutbox;
      $("me-net-dot").className = "status-dot ok"; $("me-status-text").textContent = t("online");
    } else {
      b.className = "net-banner hidden";
      $("me-net-dot").className = "status-dot ok"; $("me-status-text").textContent = t("online");
    }
  }

  async function doLocalLogout() {
    if (!state.isDemo && state.token && state.serverUrl && navigator.onLine) {
      try { await api({ action: "logout" }); } catch (_) {}
    }
    stopSync(); stopApprovalPolling();
    if (state.callEngine && state.callEngine.status !== "idle") state.callEngine.cleanup();
    state.token = ""; state.me = null; state.isDemo = false; state.pendingApproval = null;
    state.users = []; state.groups = []; state.messages = []; state.statuses = []; state.calls = []; state.outbox = [];
    state.activePeerId = null; state.activeGroupId = null; state.lastSyncTime = ""; state.pinUnlocked = false;
    rebuildChatIndex();
    localStorage.removeItem(LS.TOKEN); localStorage.removeItem(LS.USER); localStorage.removeItem(LS.DEMO); localStorage.removeItem(LS.PENDING);
    await window.ChatDB.clearUserData();
    closeAllModals();
    $("pin-lock-overlay").classList.add("hidden");
    showAuthView();
    switchAuthTab("otp");
    pingServerSilent();
  }

  async function hydrateFromDB() {
    const [users, groups, messages, outbox, calls, statuses, lastSync, drafts] = await Promise.all([
      window.ChatDB.getAll("users"), window.ChatDB.getAll("groups"), window.ChatDB.getAll("messages"),
      window.ChatDB.getAll("outbox"), window.ChatDB.getAll("calls"), window.ChatDB.getAll("statuses"),
      window.ChatDB.kvGet("lastSyncTime", ""), window.ChatDB.kvGet("drafts", {})
    ]);
    state.users = users || []; state.groups = groups || []; state.messages = messages || [];
    state.outbox = outbox || []; state.calls = calls || []; state.statuses = statuses || [];
    state.lastSyncTime = lastSync || ""; state.drafts = drafts || {};
    rebuildChatIndex();
  }

  function persistAll() {
    if (state.isDemo) return;
    window.ChatDB.putMany("users", state.users);
    window.ChatDB.putMany("groups", state.groups);
    window.ChatDB.putMany("messages", state.messages);
    window.ChatDB.putMany("calls", state.calls);
    window.ChatDB.putMany("statuses", state.statuses);
    window.ChatDB.kvSet("lastSyncTime", state.lastSyncTime);
  }

  function startSync() {
    stopSync();
    const tick = async () => {
      await syncNow();
      const delay = document.hidden ? (CFG.BG_SYNC_INTERVAL_MS || 8500) : Math.max(1500, Number((state.settings && state.settings.PollingMs) || CFG.SYNC_INTERVAL_MS || 2200));
      state.syncTimer = setTimeout(tick, delay);
    };
    tick();
  }
  function stopSync() { if (state.syncTimer) { clearTimeout(state.syncTimer); state.syncTimer = null; } }

  async function syncNow() {
    if (state.isDemo || !state.token || !state.serverUrl || !navigator.onLine || state.syncing) return;
    state.syncing = true;
    try {
      const res = await api({ action: "sync", since: state.lastSyncTime });
      if (!res || !res.ok) return;
      const prevPending = state.pendingApprovalsCount || 0;
      if (res.me) {
        state.me = res.me;
        localStorage.setItem(LS.USER, JSON.stringify(res.me));
        $("me-name").textContent = res.me.name;
        if (res.me.theme && !localStorage.getItem(LS.THEME)) applyTheme(Object.assign(defaultTheme(res.me.theme.presetId), res.me.theme), true);
      }
      if (res.settings) { state.settings = res.settings; localStorage.setItem(LS.SETTINGS, JSON.stringify(res.settings)); }
      if (Array.isArray(res.users)) state.users = res.users;
      if (Array.isArray(res.groups)) state.groups = res.groups;
      if (Array.isArray(res.statuses)) state.statuses = res.statuses;

      if (typeof res.pendingApprovals === "number") {
        state.pendingApprovalsCount = res.pendingApprovals;
        if (state.pendingApprovalsCount > prevPending) {
          playChime("alert");
          notifyIncoming("New OTP Approval Needed", `${state.pendingApprovalsCount} user(s) waiting in Admin Panel!`);
          toast(`🔔 New OTP login waiting for Admin approval!`, "ok");
        }
        updatePendingBadges();
      }

      const isInit = !state.lastSyncTime;
      const { added, updated } = upsertMessages(res.messages || []);
      if (res.serverTime) state.lastSyncTime = res.serverTime;

      if (!isInit && added.length > 0) {
        const inc = added.filter(m => m.senderId !== state.me.userId && m.msgType !== "call_log");
        if (inc.length > 0) {
          const last = inc[inc.length - 1];
          playChime("msg", last.chatKey);
          const title = last.senderId === "system_approvals" ? "Admin Approval Alert" : ((getPeer(last.senderId) || {}).name || "New Message");
          notifyIncoming(title, messagePreview(last));
          if (last.chatKey === activeKey() && !document.hidden) markActiveRead();
        }
      }

      if (Array.isArray(res.calls) && state.callEngine) {
        res.calls.forEach(c => {
          if (c.status === "ringing" && c.receiverId === state.me.userId && !state.lastSeenCallIds.has(c.callId) && state.callEngine.status === "idle") {
            state.lastSeenCallIds.add(c.callId);
            state.callEngine.presentIncoming(c, getPeer(c.callerId));
            notifyIncoming(c.callerName || "Call", c.callType === "video" ? "Incoming Video Call" : "Incoming Voice Call");
          }
        });
      }

      persistAll();
      renderSidebar();
      if (activeKey()) {
        renderChatHeader();
        if (updated) renderMessages(false);
      }
      updateNetBanner();
      if (state.outbox.length > 0) flushOutbox();
    } catch (_) { updateNetBanner(); }
    finally { state.syncing = false; }
  }

  async function flushOutbox() {
    if (state.isDemo || state.flushing || !navigator.onLine || !state.token || !state.outbox.length) return;
    state.flushing = true;
    try {
      for (const item of state.outbox.slice().sort((a,b) => (a.createdAtMs||0)-(b.createdAtMs||0))) {
        try {
          let fileUrl = item.fileUrl || "", downloadUrl = item.downloadUrl || "", fileSize = item.fileSize || 0;
          if (item.pendingUpload && item.pendingUpload.dataBase64) {
            const up = await api({ action: "upload_file", dataBase64: item.pendingUpload.dataBase64, fileName: item.pendingUpload.fileName, mimeType: item.pendingUpload.mimeType });
            if (!up || !up.ok) throw new Error((up && up.error) || "Upload failed");
            fileUrl = up.viewUrl; downloadUrl = up.downloadUrl; fileSize = up.fileSize;
            item.fileUrl = fileUrl; item.downloadUrl = downloadUrl; item.fileSize = fileSize;
            delete item.pendingUpload;
            await window.ChatDB.putOne("outbox", item);
          }
          const res = await api({
            action: "send_message", clientMsgId: item.clientMsgId,
            receiverId: item.receiverId || "", groupId: item.groupId || "",
            msgType: item.msgType, content: item.content,
            fileName: item.fileName || "", fileMime: item.fileMime || "",
            fileUrl, downloadUrl, fileSize,
            replyToId: item.replyToId || "", replyPreview: item.replyPreview || "",
            disappearDays: item.disappearDays || 0
          });
          if (res && res.ok && res.message) {
            state.outbox = state.outbox.filter(x => x.clientMsgId !== item.clientMsgId);
            await window.ChatDB.removeOne("outbox", item.clientMsgId);
            upsertMessages([res.message]);
            await window.ChatDB.putOne("messages", res.message);
          } else break;
        } catch (err) {
          if (String(err.message || "").includes("exceeds max limit")) {
            toast(err.message, "err");
            state.outbox = state.outbox.filter(x => x.clientMsgId !== item.clientMsgId);
            await window.ChatDB.removeOne("outbox", item.clientMsgId);
          }
          break;
        }
      }
      renderSidebar();
      if (activeKey()) renderMessages(false);
      updateNetBanner();
    } finally { state.flushing = false; }
  }

  async function markActiveRead() {
    if (!state.me || (!state.activePeerId && !state.activeGroupId)) return;
    const ck = activeKey();
    const list = state.chatIndex.get(ck) || [];
    let changed = false;
    list.forEach(m => {
      if (m.senderId !== state.me.userId && !(m.readBy || []).includes(state.me.userId)) {
        if (!Array.isArray(m.readBy)) m.readBy = [];
        m.readBy.push(state.me.userId);
        changed = true;
      }
    });
    if (!changed) return;
    renderSidebar();
    if (!state.isDemo && navigator.onLine) {
      api(state.activeGroupId ? { action: "mark_read", groupId: state.activeGroupId } : { action: "mark_read", fromUserId: state.activePeerId }).catch(() => {});
    }
  }

  // ---------------- Sidebar Rendering (Chats, Status, Contacts, Calls, Starred) ----------------
  function messagePreview(m) {
    if (!m) return "";
    if (m.deletedForAll) return t("deletedMsg");
    if (m.msgType === "image") return "📷 " + (m.content || "Photo");
    if (m.msgType === "video") return "🎬 " + (m.content || "Video");
    if (m.msgType === "file") return "📄 " + (m.fileName || "Document");
    if (m.msgType === "audio") return "🎤 Voice note";
    if (m.msgType === "location") return "📍 Location";
    if (m.msgType === "approval_alert") return "🔔 " + m.content;
    if (m.msgType === "call_log") return (m.fileName === "video" ? "📹 " : "📞 ") + m.content;
    return m.content || "";
  }

  function renderSidebar() {
    const list = $("sidebar-list");
    if (!list || !state.me) return;
    const q = state.sidebarQuery.trim().toLowerCase();
    $("filter-chips").classList.toggle("hidden", state.activeTab !== "chats");

    if (state.activeTab === "chats") {
      const threads = [];
      const userHasStatus = new Set(state.statuses.map(s => s.userId));

      state.users.forEach(u => {
        const ck = chatKey(state.me.userId, u.userId);
        const msgs = state.chatIndex.get(ck) || [];
        const last = msgs[msgs.length - 1] || null;
        const unread = msgs.filter(m => m.senderId === u.userId && !(m.readBy || []).includes(state.me.userId)).length;
        const meta = getMeta(ck);
        threads.push({ type: "dm", id: u.userId, key: ck, obj: u, last, unread, pinned: !!meta.pinned, archived: !!meta.archived, muted: !!meta.muted, ts: last ? Date.parse(last.createdAt || 0) : 0, hasStatus: userHasStatus.has(u.userId) });
      });

      state.groups.forEach(g => {
        const ck = "grp_" + g.groupId;
        const msgs = state.chatIndex.get(ck) || [];
        const last = msgs[msgs.length - 1] || null;
        const unread = msgs.filter(m => m.senderId !== state.me.userId && !(m.readBy || []).includes(state.me.userId)).length;
        const meta = getMeta(ck);
        threads.push({ type: "group", id: g.groupId, key: ck, obj: g, last, unread, pinned: !!meta.pinned, archived: !!meta.archived, muted: !!meta.muted, ts: last ? Date.parse(last.createdAt || 0) : Date.parse(g.createdAt || 0) });
      });

      const filtered = threads.filter(x => {
        if (state.chatFilter === "archived") { if (!x.archived) return false; }
        else if (x.archived) return false;
        if (state.chatFilter === "unread" && x.unread === 0) return false;
        if (state.chatFilter === "groups" && x.type !== "group") return false;
        if (state.chatFilter === "pinned" && !x.pinned) return false;
        if (state.chatFilter.startsWith("tag:") && (x.type !== "dm" || x.obj.tag !== state.chatFilter.slice(4))) return false;
        if (q) {
          return (x.obj.name || "").toLowerCase().includes(q) || (x.obj.username || "").toLowerCase().includes(q) || (x.last && messagePreview(x.last).toLowerCase().includes(q));
        }
        return true;
      }).sort((a, b) => (b.pinned - a.pinned) || (b.ts - a.ts) || (a.obj.name || "").localeCompare(b.obj.name || ""));

      if (!filtered.length) { list.innerHTML = `<div class="empty-list"><span class="big-emoji">💬</span>Is filter mein koi chat nahi mili.</div>`; return; }

      list.innerHTML = filtered.map(x => {
        const active = (x.type === "group" ? x.id === state.activeGroupId : x.id === state.activePeerId) ? "active" : "";
        const draft = state.drafts[x.key];
        const prevCls = x.obj.isTyping ? "chat-item-preview typing" : (draft ? "chat-item-preview draft" : "chat-item-preview");
        const prevTxt = x.obj.isTyping ? t("typing") : (draft ? `Draft: ${draft}` : (x.last ? (x.last.senderId === state.me.userId ? "You: " : "") + messagePreview(x.last) : (x.obj.bio || (x.type === "group" ? `${(x.obj.members||[]).length} members` : `@${x.obj.username}`))));
        const tag = x.type === "dm" && x.obj.tag ? `<span class="client-tag" style="background:${TAG_COLORS[x.obj.tag]||"#0d9488"};">${esc(x.obj.tag)}</span>` : "";
        const grpTag = x.type === "group" ? `<span class="role-tag">Group</span>` : (x.obj.role === "admin" ? `<span class="role-tag">Admin</span>` : "");
        return `<div class="chat-item ${active}" data-open-type="${x.type}" data-open-id="${esc(x.id)}">
          ${renderAvatarHtml(x.obj, "", x.type === "dm", !!x.hasStatus)}
          <div class="chat-item-body">
            <div class="chat-item-top">
              <div class="chat-item-name">${esc(x.obj.name)}${grpTag}${tag}</div>
              <div class="chat-item-time">${x.last ? esc(formatTime(x.last.createdAt)) : ""}</div>
            </div>
            <div class="chat-item-bottom">
              <div class="${prevCls}">${esc(prevTxt)}</div>
              <div class="chat-badges">${x.muted ? "🔕" : ""}${x.pinned ? "📌" : ""}${x.unread ? `<span class="unread-badge">${x.unread}</span>` : ""}</div>
            </div>
          </div></div>`;
      }).join("");
      list.querySelectorAll("[data-open-id]").forEach(el => el.addEventListener("click", () => {
        if (el.dataset.openType === "group") openGroup(el.dataset.openId);
        else openChat(el.dataset.openId);
      }));
    } else if (state.activeTab === "status") {
      const grouped = new Map();
      state.statuses.forEach(s => {
        if (!grouped.has(s.userId)) grouped.set(s.userId, []);
        grouped.get(s.userId).push(s);
      });
      let html = `<div class="chat-item" id="btn-create-status">
        ${renderAvatarHtml(state.me, "", false, false)}
        <div class="chat-item-body"><div class="chat-item-name">➕ Mera Status Lagayein</div><div class="chat-item-preview">24 ghante ka text ya photo update</div></div>
      </div>`;
      grouped.forEach((arr, uidVal) => {
        const last = arr[arr.length - 1];
        html += `<div class="chat-item" data-view-story="${esc(last.statusId)}">
          ${renderAvatarHtml({ name: last.userName, avatarColor: last.userAvatarColor }, "", false, true)}
          <div class="chat-item-body"><div class="chat-item-top"><div class="chat-item-name">${esc(last.userName)}${uidVal === state.me.userId ? " (You)" : ""}</div><div class="chat-item-time">${esc(formatTime(last.createdAt))}</div></div>
          <div class="chat-item-preview">${last.statusType === "image" ? "📷 Photo Status" : esc(last.content.slice(0, 48))} · ${arr.length} update</div></div></div>`;
      });
      if (grouped.size === 0) html += `<div class="empty-list"><span class="big-emoji">⭕</span>Abhi koi 24h status nahi hai.</div>`;
      list.innerHTML = html;
      $("btn-create-status").addEventListener("click", openStatusCreator);
      list.querySelectorAll("[data-view-story]").forEach(el => el.addEventListener("click", () => openStoryViewer(el.dataset.viewStory)));
    } else if (state.activeTab === "contacts") {
      const items = state.users.filter(u => !q || u.name.toLowerCase().includes(q) || (u.phone || "").includes(q)).sort((a,b) => (b.isOnline - a.isOnline) || a.name.localeCompare(b.name));
      if (!items.length) { list.innerHTML = `<div class="empty-list"><span class="big-emoji">👥</span>Abhi koi dost/client nahi hai.</div>`; return; }
      list.innerHTML = items.map(u => `<div class="chat-item" data-open-id="${esc(u.userId)}">
        ${renderAvatarHtml(u, "", true)}
        <div class="chat-item-body"><div class="chat-item-top"><div class="chat-item-name">${esc(u.name)}</div>
        <div style="display:flex;gap:2px;"><button class="icon-btn" style="width:28px;height:28px;font-size:13px;" data-qc="audio" data-p="${esc(u.userId)}">📞</button><button class="icon-btn" style="width:28px;height:28px;font-size:13px;" data-qc="video" data-p="${esc(u.userId)}">📹</button></div></div>
        <div class="chat-item-preview">${esc(u.isOnline ? "🟢 Online" : formatLastSeen(u))}</div></div></div>`).join("");
      list.querySelectorAll("[data-open-id]").forEach(el => el.addEventListener("click", (ev) => { if (!ev.target.closest("[data-qc]")) openChat(el.dataset.openId); }));
      list.querySelectorAll("[data-qc]").forEach(b => b.addEventListener("click", (ev) => { ev.stopPropagation(); const u = getPeer(b.dataset.p); if (u) state.callEngine.startOutgoing(u, b.dataset.qc); }));
    } else if (state.activeTab === "calls") {
      if (!state.isDemo && navigator.onLine) {
        api({ action: "get_calls" }).then(r => { if (r && r.ok && Array.isArray(r.calls)) { state.calls = r.calls; renderCallsList(list); } }).catch(() => {});
      }
      renderCallsList(list);
    } else if (state.activeTab === "starred") {
      const starred = state.messages.filter(m => !m.deletedForAll && Array.isArray(m.starredBy) && m.starredBy.includes(state.me.userId)).reverse();
      if (!starred.length) { list.innerHTML = `<div class="empty-list"><span class="big-emoji">⭐</span>Koi starred message nahi hai.</div>`; return; }
      list.innerHTML = starred.map(m => {
        const peer = m.groupId ? (getGroup(m.groupId) || { name: "Group", avatarColor: "#7c3aed" }) : (getPeer(m.senderId === state.me.userId ? m.receiverId : m.senderId) || { name: "Chat", avatarColor: "#0d9488" });
        return `<div class="chat-item" data-jp="${esc(m.groupId ? "grp:" + m.groupId : (m.senderId === state.me.userId ? m.receiverId : m.senderId))}" data-jm="${esc(m.msgId)}">
          ${renderAvatarHtml(peer, "sm", false)}
          <div class="chat-item-body"><div class="chat-item-top"><div class="chat-item-name">⭐ ${esc(peer.name)}</div><div class="chat-item-time">${esc(formatTime(m.createdAt))}</div></div>
          <div class="chat-item-preview">${esc(messagePreview(m))}</div></div></div>`;
      }).join("");
      list.querySelectorAll("[data-jm]").forEach(el => el.addEventListener("click", () => {
        if (el.dataset.jp.startsWith("grp:")) openGroup(el.dataset.jp.slice(4)); else openChat(el.dataset.jp);
        setTimeout(() => scrollToMessage(el.dataset.jm), 220);
      }));
    }
  }

  function renderCallsList(list) {
    if (state.activeTab !== "calls") return;
    const rows = state.calls.slice().sort((a,b) => Date.parse(b.createdAt||0) - Date.parse(a.createdAt||0));
    if (!rows.length) { list.innerHTML = `<div class="empty-list"><span class="big-emoji">📞</span>Abhi koi call history nahi hai.</div>`; return; }
    list.innerHTML = rows.map(c => {
      const pid = c.callerId === state.me.userId ? c.receiverId : c.callerId;
      const peer = getPeer(pid) || { userId: pid, name: c.callerName || "Contact", avatarColor: "#0d9488" };
      const col = (c.status === "missed" || c.status === "rejected") ? "color:var(--danger);" : "color:var(--online);";
      return `<div class="chat-item" data-rd="${esc(pid)}" data-rt="${esc(c.callType)}">
        ${renderAvatarHtml(peer, "", true)}
        <div class="chat-item-body"><div class="chat-item-top"><div class="chat-item-name">${esc(peer.name)}</div><div class="chat-item-time">${esc(formatTime(c.createdAt))}</div></div>
        <div class="chat-item-bottom"><div class="chat-item-preview"><span style="${col}font-weight:800;">${c.callerId===state.me.userId?"↗":"↙"}</span> ${esc(c.status)} · ${formatDuration(c.durationSec)}</div><span>${c.callType==="video"?"📹":"📞"}</span></div></div></div>`;
    }).join("");
    list.querySelectorAll("[data-rd]").forEach(el => el.addEventListener("click", () => { const u = getPeer(el.dataset.rd); if (u) state.callEngine.startOutgoing(u, el.dataset.rt); }));
  }

  // ---------------- Active Chat / Group Workspace ----------------
  function openChat(peerId) {
    if (activeKey()) state.drafts[activeKey()] = $("msg-input").value;
    state.activePeerId = peerId; state.activeGroupId = null; state.renderLimit = 80;
    state.seenFirstUnreadChatKey = null;
    finishOpenChat();
  }
  function openGroup(groupId) {
    if (activeKey()) state.drafts[activeKey()] = $("msg-input").value;
    state.activeGroupId = groupId; state.activePeerId = null; state.renderLimit = 80;
    state.seenFirstUnreadChatKey = null;
    finishOpenChat();
  }
  function finishOpenChat() {
    state.replyTo = null; state.editingMsgId = null; hideReplyBar(); closePopovers();
    $("chat-welcome").classList.add("hidden");
    $("chat-active").classList.remove("hidden");
    $("app-shell").classList.add("chat-open");
    $("msg-input").value = state.drafts[activeKey()] || "";
    autoSizeTextarea(); updateSendOrMicIcon();
    renderChatHeader(); renderMessages(true); renderSidebar(); markActiveRead();
    if (window.innerWidth >= 768) $("msg-input").focus();
  }

  function renderChatHeader() {
    const ck = activeKey();
    const isGrp = !!state.activeGroupId;
    const target = isGrp ? getGroup(state.activeGroupId) : getPeer(state.activePeerId);
    if (!target) return;
    setAvatarEl($("peer-avatar"), target, !isGrp);
    $("peer-name").textContent = target.name;
    const stEl = $("peer-status");
    if (isGrp) { stEl.textContent = `${(target.members||[]).length} members`; stEl.className = "chat-peer-status"; }
    else { stEl.textContent = formatLastSeen(target); stEl.className = "chat-peer-status" + (target.isTyping ? " typing" : (target.isOnline ? " online" : "")); }
    $("btn-voice-call").classList.toggle("hidden", isGrp);
    $("btn-video-call").classList.toggle("hidden", isGrp);
    $("btn-chat-pin-thread").classList.toggle("active", !!getMeta(ck).pinned);

    // Pinned message bar inside chat
    const pinnedMsg = (state.chatIndex.get(ck) || []).slice().reverse().find(m => m.isPinned && !m.deletedForAll);
    $("pinned-bar").classList.toggle("hidden", !pinnedMsg);
    if (pinnedMsg) {
      $("pinned-bar-text").textContent = messagePreview(pinnedMsg);
      $("pinned-bar").dataset.msgId = pinnedMsg.msgId;
    }
  }

  function extractDriveId(u) {
    if (!u) return "";
    const m1 = u.match(/\/d\/([a-zA-Z0-9_-]{12,})/); if (m1) return m1[1];
    const m2 = u.match(/[?&]id=([a-zA-Z0-9_-]{12,})/); return m2 ? m2[1] : "";
  }

  function renderMessages(scrollBottom = false) {
    const box = $("messages-scroll");
    const ck = activeKey();
    if (!box || !ck) return;
    const q = state.chatSearchQuery.trim().toLowerCase();
    const all = (state.chatIndex.get(ck) || []).filter(m => !q || (m.content||"").toLowerCase().includes(q) || (m.fileName||"").toLowerCase().includes(q));
    const sliceStart = q ? 0 : Math.max(0, all.length - state.renderLimit);
    const msgs = all.slice(sliceStart);
    const wasNearBottom = (box.scrollHeight - box.scrollTop - box.clientHeight) < 130;

    let html = "";
    if (!q && sliceStart > 0) html += `<button class="load-older-btn" id="btn-load-older" type="button">↑ Load earlier messages (${sliceStart} more)</button>`;

    const firstUnread = state.seenFirstUnreadChatKey !== ck ? msgs.find(m => m.senderId !== state.me.userId && !(m.readBy||[]).includes(state.me.userId)) : null;
    if (firstUnread) state.seenFirstUnreadChatKey = ck;

    let lastDate = "";
    msgs.forEach(m => {
      const dl = formatDateLabel(m.createdAt);
      if (dl !== lastDate) { lastDate = dl; html += `<div class="date-chip">${esc(dl)}</div>`; }
      if (firstUnread && m.msgId === firstUnread.msgId) html += `<div class="unread-divider">Unread Messages</div>`;

      if (m.msgType === "call_log") {
        const missed = m.fileMime === "missed" || m.fileMime === "rejected";
        html += `<div class="msg-row center" id="msg-${esc(m.msgId)}"><div class="msg-call-pill ${missed?"missed":""}">${m.fileName==="video"?"📹":"📞"} ${esc(m.content)} · ${esc(formatTime(m.createdAt))}</div></div>`;
        return;
      }
      if (m.msgType === "approval_alert") {
        html += `<div class="msg-row center" id="msg-${esc(m.msgId)}"><div class="approval-card-msg">🔔 ${esc(m.content)}</div></div>`;
        return;
      }

      const isOut = m.senderId === state.me.userId;
      const isStarred = Array.isArray(m.starredBy) && m.starredBy.includes(state.me.userId);
      let body = "";
      if (state.activeGroupId && !isOut) {
        const snd = getPeer(m.senderId);
        if (snd) body += `<div class="msg-sender-name">${esc(snd.name)}</div>`;
      }

      if (m.deletedForAll) {
        body += `<div class="msg-text">${esc(t("deletedMsg"))}</div>`;
      } else {
        if (m.replyPreview) body += `<span class="msg-reply-quote" data-jump="${esc(m.replyToId)}">↩ ${esc(m.replyPreview)}</span>`;
        if (m.msgType === "image") {
          const src = m.fileUrl || m.localPreview || "";
          const fid = extractDriveId(m.fileUrl || m.downloadUrl);
          const fb = fid ? `onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src='https://drive.google.com/thumbnail?id=${fid}&sz=w1200';}"` : "";
          body += `<img class="msg-image" src="${esc(src)}" alt="Photo" loading="lazy" ${fb} data-lightbox="${esc(src)}" data-dl="${esc(m.downloadUrl||src)}">`;
          if (m.content) body += `<div class="msg-text">${linkify(esc(m.content))}</div>`;
        } else if (m.msgType === "video") {
          const src = m.localPreview || m.downloadUrl || m.fileUrl || "";
          body += `<video class="msg-video" controls playsinline preload="metadata" src="${esc(src)}"></video>`;
          if (m.content) body += `<div class="msg-text">${linkify(esc(m.content))}</div>`;
        } else if (m.msgType === "file") {
          const ext = ((m.fileName||"FILE").split(".").pop()||"FILE").toUpperCase().slice(0,4);
          const dl = m.downloadUrl || m.fileUrl || "#";
          body += `<div class="msg-file-card"><div class="file-badge">${esc(ext)}</div><div class="file-meta"><div class="file-name">${esc(m.fileName||"Document")}</div><div class="file-size">${esc(formatBytes(m.fileSize))}</div></div>
            <div style="display:flex;gap:4px;">${m.fileUrl&&m.fileUrl!=="#"?`<a class="file-dl" href="${esc(m.fileUrl)}" target="_blank" rel="noopener">👁️</a>`:""}<a class="file-dl" href="${esc(dl)}" target="_blank" rel="noopener">⬇️</a></div></div>`;
        } else if (m.msgType === "audio") {
          const src = m.localPreview || m.downloadUrl || m.fileUrl || "";
          const fid = extractDriveId(m.fileUrl || m.downloadUrl);
          const bars = [35,62,88,50,74,95,48,68,82,42,58,76,40,66,52,32].map(h => `<span class="vp-bar" style="height:${h}%;"></span>`).join("");
          body += `<div class="voice-player" data-src="${esc(src)}" data-fid="${esc(fid)}">
            <button type="button" class="vp-play">▶</button>
            <div class="vp-wave">${bars}</div>
            <button type="button" class="vp-speed" data-spd="1">1x</button>
          </div>`;
        } else if (m.msgType === "location") {
          body += `<a class="msg-location" href="${esc(m.fileUrl||m.content)}" target="_blank" rel="noopener"><span style="font-size:24px;">📍</span><div><div style="font-weight:700;font-size:13px;">Shared Location</div><div style="font-size:11px;opacity:0.78;">${esc(m.fileName||"Google Maps")}</div></div></a>`;
        } else {
          body += `<div class="msg-text">${linkify(esc(m.content))}</div>`;
        }
      }

      let tickHtml = "";
      if (isOut) {
        if (m.pending) tickHtml = `<span class="tick pending">⏱</span>`;
        else if (state.activeGroupId ? (m.readBy||[]).length > 1 : (m.readBy||[]).includes(state.activePeerId)) tickHtml = `<span class="tick read">✓✓</span>`;
        else tickHtml = `<span class="tick">✓</span>`;
      }
      let reactHtml = "";
      if (m.reactions && typeof m.reactions === "object") {
        const cnts = {}; Object.values(m.reactions).forEach(e => { if (e) cnts[e] = (cnts[e]||0) + 1; });
        const keys = Object.keys(cnts);
        if (keys.length) reactHtml = `<div class="msg-reactions">${keys.map(e => `<span class="react-chip" data-rm="${esc(m.msgId)}" data-re="${esc(e)}">${esc(e)}${cnts[e]>1?" "+cnts[e]:""}</span>`).join("")}</div>`;
      }

      html += `<div class="msg-row ${isOut?"out":"in"}" id="msg-${esc(m.msgId)}" data-msgid="${esc(m.msgId)}">
        <div class="msg-bubble ${m.deletedForAll?"deleted":""}">
          ${m.deletedForAll ? "" : `<button class="msg-menu-btn" type="button" data-open-ctx="${esc(m.msgId)}">⌄</button>`}
          ${body}
          <div class="msg-meta">${m.isPinned?"<span>📌</span>":""}${isStarred?"<span>⭐</span>":""}${m.editedAt?"<span>(edited)</span>":""}<span>${esc(formatTime(m.createdAt))}</span>${tickHtml}</div>
        </div>${reactHtml}</div>`;
    });

    box.innerHTML = html;

    // Bind dynamic handlers inside message list
    if ($("btn-load-older")) $("btn-load-older").addEventListener("click", () => { state.renderLimit += 80; renderMessages(false); });
    box.querySelectorAll("[data-lightbox]").forEach(img => img.addEventListener("click", () => { $("lightbox-img").src = img.dataset.lightbox; $("lightbox-dl").href = img.dataset.dl; $("modal-lightbox").classList.remove("hidden"); }));
    box.querySelectorAll("[data-open-ctx]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); openContextMenu(b.dataset.openCtx, ev.clientX, ev.clientY); }));
    box.querySelectorAll("[data-jump]").forEach(el => el.addEventListener("click", () => scrollToMessage(el.dataset.jump)));
    box.querySelectorAll("[data-rm]").forEach(el => el.addEventListener("click", () => reactMessage(el.dataset.rm, el.dataset.re)));

    // Swipe-to-Reply (Mobile touch) + Right-click Context Menu
    box.querySelectorAll(".msg-row[data-msgid]").forEach(row => {
      let sx = 0, sy = 0;
      row.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      row.addEventListener("touchend", e => {
        const dx = e.changedTouches[0].clientX - sx, dy = Math.abs(e.changedTouches[0].clientY - sy);
        if (dx > 64 && dy < 40) { const m = state.msgById.get(row.dataset.msgid); if (m && !m.deletedForAll) setReply(m); }
      }, { passive: true });
      row.addEventListener("contextmenu", e => {
        const m = state.msgById.get(row.dataset.msgid); if (!m || m.deletedForAll) return;
        e.preventDefault(); openContextMenu(m.msgId, e.clientX, e.clientY);
      });
    });

    // Custom Voice Note Player with 1x / 1.5x / 2x Speed!
    box.querySelectorAll(".voice-player").forEach(vp => {
      const btn = vp.querySelector(".vp-play"), spd = vp.querySelector(".vp-speed"), bars = vp.querySelectorAll(".vp-bar");
      let aud = null;
      const speeds = [1, 1.5, 2];
      spd.addEventListener("click", () => {
        const cur = Number(spd.dataset.spd || 1);
        const nxt = speeds[(speeds.indexOf(cur) + 1) % speeds.length];
        spd.dataset.spd = String(nxt); spd.textContent = nxt + "x";
        if (aud) aud.playbackRate = nxt;
      });
      btn.addEventListener("click", async () => {
        if (!aud) {
          let src = vp.dataset.src;
          const fid = vp.dataset.fid;
          if (!src || (fid && state.blobAudioCache.has(fid))) src = state.blobAudioCache.get(fid) || src;
          aud = new Audio(src);
          aud.playbackRate = Number(spd.dataset.spd || 1);
          aud.addEventListener("error", async () => {
            if (!fid || state.isDemo || aud.dataset.fb) return;
            aud.dataset.fb = "1";
            try {
              const r = await api({ action: "get_file_data", fileId: fid });
              if (r && r.ok && r.dataBase64) {
                const bin = atob(r.dataBase64), arr = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
                const bu = URL.createObjectURL(new Blob([arr], { type: r.mimeType || "audio/webm" }));
                state.blobAudioCache.set(fid, bu);
                aud.src = bu; aud.play().catch(() => {});
              }
            } catch (_) {}
          });
          aud.addEventListener("timeupdate", () => {
            const pct = aud.duration ? (aud.currentTime / aud.duration) : 0;
            const cut = Math.floor(pct * bars.length);
            bars.forEach((b, i) => b.classList.toggle("played", i < cut));
          });
          aud.addEventListener("ended", () => { btn.textContent = "▶"; bars.forEach(b => b.classList.remove("played")); });
        }
        if (aud.paused) { aud.play().catch(() => toast("Audio load error", "err")); btn.textContent = "⏸"; }
        else { aud.pause(); btn.textContent = "▶"; }
      });
    });

    if (scrollBottom || wasNearBottom) box.scrollTop = box.scrollHeight;
    updateScrollFab();
  }

  function scrollToMessage(id) {
    const el = $("msg-" + id); if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("highlight"); setTimeout(() => el.classList.remove("highlight"), 1400);
  }
  function updateScrollFab() {
    const b = $("messages-scroll"); if (!b) return;
    $("scroll-bottom-btn").classList.toggle("hidden", (b.scrollHeight - b.scrollTop - b.clientHeight) < 180);
  }

  // ---------------- Send / Edit / Upload ----------------
  async function queueAndSendMessage({ msgType, content, fileName = "", fileMime = "", fileUrl = "", downloadUrl = "", fileSize = 0, pendingUpload = null, localPreview = "" }) {
    const ck = activeKey(); if (!ck || !state.me) return;
    if (state.activePeerId && isBlocked(state.activePeerId)) { toast("Contact blocked hai. Unblock karke message bhejein.", "err"); return; }

    const clientMsgId = uid("m");
    const now = new Date().toISOString();
    const disappearDays = Number(getMeta(ck).disappearDays || 0);
    const optimistic = {
      msgId: clientMsgId, chatKey: ck, senderId: state.me.userId,
      receiverId: state.activeGroupId ? "" : state.activePeerId, groupId: state.activeGroupId || "",
      msgType: msgType || "text", content: content || "", fileName, fileMime, fileUrl, downloadUrl, fileSize, localPreview,
      replyToId: state.replyTo ? state.replyTo.msgId : "", replyPreview: state.replyTo ? messagePreview(state.replyTo).slice(0, 110) : "",
      reactions: {}, starredBy: [], readBy: [state.me.userId], deletedForAll: false, pending: !state.isDemo,
      expiresAt: disappearDays ? new Date(Date.now() + disappearDays * 86400000).toISOString() : "",
      createdAt: now, updatedAt: now
    };
    upsertMessages([optimistic]);
    if (!state.isDemo) await window.ChatDB.putOne("messages", optimistic);
    state.replyTo = null; hideReplyBar(); playChime("send");
    renderSidebar(); renderMessages(true);

    if (state.isDemo) {
      if (msgType === "text" && state.activePeerId) {
        const pid = state.activePeerId;
        setTimeout(() => { const p = getPeer(pid); if (p) { p.isTyping = true; renderChatHeader(); renderSidebar(); } }, 450);
        setTimeout(() => {
          const p = getPeer(pid); if (p) p.isTyping = false;
          upsertMessages([{ msgId: uid("dm"), chatKey: chatKey(state.me.userId, pid), senderId: pid, receiverId: state.me.userId, msgType: "text", content: "Demo ✅ Fast reply! Live mode mein real Google Sheet + CacheService sync chalega.", reactions: {}, starredBy: [], readBy: [pid], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]);
          playChime("msg"); renderChatHeader(); renderSidebar(); if (state.activePeerId === pid) renderMessages(true);
        }, 1250);
      }
      return;
    }

    const outItem = {
      clientMsgId, receiverId: optimistic.receiverId, groupId: optimistic.groupId, msgType: optimistic.msgType,
      content: optimistic.content, fileName, fileMime, fileUrl, downloadUrl, fileSize,
      replyToId: optimistic.replyToId, replyPreview: optimistic.replyPreview, disappearDays, pendingUpload, createdAtMs: Date.now()
    };
    state.outbox.push(outItem);
    await window.ChatDB.putOne("outbox", outItem);
    updateNetBanner();
    if (navigator.onLine) flushOutbox();
  }

  async function handleSendText() {
    const inp = $("msg-input");
    const txt = inp.value.trim();
    if (!txt) return;
    inp.value = ""; state.drafts[activeKey()] = ""; $("slash-popover").classList.add("hidden");
    autoSizeTextarea(); updateSendOrMicIcon();

    if (state.editingMsgId) {
      const id = state.editingMsgId; state.editingMsgId = null; hideReplyBar();
      const m = state.msgById.get(id);
      if (m) {
        m.content = txt; m.editedAt = new Date().toISOString(); m.updatedAt = m.editedAt;
        renderMessages(false); renderSidebar();
        if (!state.isDemo && navigator.onLine) api({ action: "edit_message", msgId: id, content: txt }).catch(() => {});
        toast("Message edited ✓", "ok");
      }
      return;
    }
    await queueAndSendMessage({ msgType: "text", content: txt });
  }

  function hideReplyBar() { $("reply-bar").classList.add("hidden"); }
  function setReply(m) { state.editingMsgId = null; state.replyTo = m; $("reply-bar-title").textContent = "Replying"; $("reply-bar-body").textContent = messagePreview(m); $("reply-bar").classList.remove("hidden"); $("msg-input").focus(); }
  function setEdit(m) { state.replyTo = null; state.editingMsgId = m.msgId; $("reply-bar-title").textContent = "✏️ Editing message"; $("reply-bar-body").textContent = m.content; $("msg-input").value = m.content; $("reply-bar").classList.remove("hidden"); autoSizeTextarea(); updateSendOrMicIcon(); $("msg-input").focus(); }
  function autoSizeTextarea() { const tEl = $("msg-input"); if (!tEl) return; tEl.style.height = "auto"; tEl.style.height = Math.min(120, tEl.scrollHeight) + "px"; }
  function updateSendOrMicIcon() { const has = $("msg-input").value.trim().length > 0; $("icon-mic").classList.toggle("hidden", has); $("icon-send").classList.toggle("hidden", !has); }

  // ---------------- Slash Quick Replies ----------------
  function checkSlashTemplates() {
    const val = $("msg-input").value;
    const pop = $("slash-popover");
    if (!val.startsWith("/")) { pop.classList.add("hidden"); return; }
    const q = val.toLowerCase();
    const hits = state.quickReplies.filter(r => r.cmd.toLowerCase().includes(q) || (r.title||"").toLowerCase().includes(q));
    if (!hits.length) { pop.classList.add("hidden"); return; }
    pop.innerHTML = hits.map(r => `<button type="button" class="slash-item" data-stxt="${esc(r.text)}"><div class="slash-cmd">${esc(r.cmd)} · ${esc(r.title||"")}</div><div class="slash-txt">${esc(r.text)}</div></button>`).join("");
    pop.classList.remove("hidden");
    pop.querySelectorAll("[data-stxt]").forEach(b => b.addEventListener("click", () => {
      $("msg-input").value = b.dataset.stxt; pop.classList.add("hidden"); autoSizeTextarea(); updateSendOrMicIcon(); $("msg-input").focus();
    }));
  }

  // ---------------- File / Image / Video / DP Compression ----------------
  function compressImage(blob, maxPx = CFG.MAX_IMAGE_PX || 1280, q = CFG.IMAGE_QUALITY || 0.74) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width, h = img.height;
          if (w > maxPx || h > maxPx) { if (w >= h) { h = Math.round(h*maxPx/w); w = maxPx; } else { w = Math.round(w*maxPx/h); h = maxPx; } }
          const c = document.createElement("canvas"); c.width = w; c.height = h;
          c.getContext("2d").drawImage(img, 0, 0, w, h);
          const dataUrl = c.toDataURL("image/jpeg", q);
          res({ dataUrl, mimeType: "image/jpeg", approxSize: Math.round(dataUrl.length * 0.75) });
        };
        img.onerror = () => rej(new Error("Invalid image"));
        img.src = r.result;
      };
      r.onerror = () => rej(new Error("Read error"));
      r.readAsDataURL(blob);
    });
  }
  function fileToDataUrl(f) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error("Read error")); r.readAsDataURL(f); }); }

  async function sendPhotoFile(f, caption = "") {
    try {
      const { dataUrl, mimeType, approxSize } = await compressImage(f);
      const name = `photo_${Date.now()}.jpg`;
      await queueAndSendMessage({ msgType: "image", content: caption, fileName: name, fileMime: mimeType, fileUrl: state.isDemo ? dataUrl : "", downloadUrl: state.isDemo ? dataUrl : "", localPreview: dataUrl, fileSize: approxSize, pendingUpload: state.isDemo ? null : { dataBase64: dataUrl, fileName: name, mimeType } });
    } catch (e) { toast(e.message, "err"); }
  }
  async function sendAnyFile(f) {
    const maxMB = Number((state.settings && state.settings.MaxUploadMB) || CFG.MAX_UPLOAD_MB || 8);
    if (f.size > maxMB * 1024 * 1024) { toast(`Max limit ${maxMB} MB hai.`, "err"); return; }
    if ((f.type||"").startsWith("image/")) { await sendPhotoFile(f); return; }
    const isVid = (f.type||"").startsWith("video/");
    const dataUrl = await fileToDataUrl(f);
    await queueAndSendMessage({ msgType: isVid ? "video" : "file", content: "", fileName: f.name, fileMime: f.type || "application/octet-stream", fileUrl: state.isDemo ? "#" : "", downloadUrl: state.isDemo ? dataUrl : "", localPreview: isVid ? dataUrl : "", fileSize: f.size, pendingUpload: state.isDemo ? null : { dataBase64: dataUrl, fileName: f.name, mimeType: f.type || "application/octet-stream" } });
  }

  // ---------------- Camera, Voice Note & Location ----------------
  async function openCameraModal() {
    closePopovers(); $("cam-preview").classList.add("hidden"); $("cam-video").classList.remove("hidden");
    $("cam-live-controls").classList.remove("hidden"); $("cam-review-controls").classList.add("hidden"); $("cam-caption-wrap").classList.add("hidden");
    $("cam-caption").value = ""; state.camBlob = null; $("modal-camera").classList.remove("hidden");
    await startCamStream();
  }
  async function startCamStream() {
    stopCamStream();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { closeCameraModal(); $("input-camera-fallback").click(); return; }
    try { state.camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: state.camFacing }, audio: false }); $("cam-video").srcObject = state.camStream; }
    catch (_) { closeCameraModal(); $("input-camera-fallback").click(); }
  }
  function stopCamStream() { if (state.camStream) { state.camStream.getTracks().forEach(t => t.stop()); state.camStream = null; } if ($("cam-video")) $("cam-video").srcObject = null; }
  function closeCameraModal() { stopCamStream(); $("modal-camera").classList.add("hidden"); }

  async function startVoiceRec() {
    if (state.mediaRecorder || !navigator.mediaDevices || typeof MediaRecorder === "undefined") { toast("Mic HTTPS browser mein chalega.", "err"); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/aac"].find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
      const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      state.recChunks = []; state.recCanceled = false; state.mediaRecorder = mr;
      mr.ondataavailable = e => { if (e.data.size > 0) state.recChunks.push(e.data); };
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop()); clearInterval(state.recTimer); state.mediaRecorder = null;
        $("recording-bar").classList.add("hidden"); $("composer-input-wrap").classList.remove("hidden"); updateSendOrMicIcon();
        if (state.recCanceled || !state.recChunks.length) return;
        const mType = mr.mimeType || mime || "audio/webm";
        const blob = new Blob(state.recChunks, { type: mType });
        const dataUrl = await fileToDataUrl(blob);
        const fn = `voice_${Date.now()}.${mType.includes("mp4")?"m4a":"webm"}`;
        await queueAndSendMessage({ msgType: "audio", content: "Voice note", fileName: fn, fileMime: mType, fileUrl: state.isDemo ? dataUrl : "", downloadUrl: state.isDemo ? dataUrl : "", localPreview: dataUrl, fileSize: blob.size, pendingUpload: state.isDemo ? null : { dataBase64: dataUrl, fileName: fn, mimeType: mType } });
      };
      mr.start(); state.recStart = Date.now();
      $("composer-input-wrap").classList.add("hidden"); $("recording-bar").classList.remove("hidden");
      $("icon-mic").classList.add("hidden"); $("icon-send").classList.remove("hidden");
      state.recTimer = setInterval(() => { const s = Math.floor((Date.now()-state.recStart)/1000); $("rec-timer").textContent = formatDuration(s); if (s >= 120) stopVoiceRec(false); }, 500);
    } catch (_) { toast("Mic permission blocked.", "err"); }
  }
  function stopVoiceRec(cancel = false) { if (state.mediaRecorder) { state.recCanceled = cancel; try { state.mediaRecorder.stop(); } catch (_) {} } }

  function shareLocation() {
    closePopovers();
    if (!navigator.geolocation) { toast("GPS unavailable.", "err"); return; }
    navigator.geolocation.getCurrentPosition(pos => {
      const lat = pos.coords.latitude.toFixed(6), lng = pos.coords.longitude.toFixed(6);
      const url = `https://www.google.com/maps?q=${lat},${lng}`;
      queueAndSendMessage({ msgType: "location", content: url, fileName: `${lat}, ${lng}`, fileUrl: url });
    }, () => toast("Location permission blocked.", "err"));
  }

  // ---------------- Context Menu & Message Actions ----------------
  function openContextMenu(id, x, y) {
    state.ctxMsgId = id; const m = state.msgById.get(id); if (!m) return;
    const menu = $("ctx-menu");
    const isMine = m.senderId === state.me.userId;
    menu.querySelector('[data-act="edit"]').classList.toggle("hidden", !isMine || m.msgType !== "text");
    menu.querySelector('[data-act="delete"]').classList.toggle("hidden", !isMine && state.me.role !== "admin");
    menu.querySelector('[data-act="copy"]').classList.toggle("hidden", m.msgType !== "text" && m.msgType !== "location");
    menu.classList.remove("hidden");
    menu.style.left = Math.max(8, Math.min(window.innerWidth - 216, x - 100)) + "px";
    menu.style.top = Math.max(8, Math.min(window.innerHeight - 360, y)) + "px";
  }
  function closeContextMenu() { $("ctx-menu").classList.add("hidden"); }
  function closePopovers() { $("attach-popover").classList.add("hidden"); $("emoji-popover").classList.add("hidden"); $("slash-popover").classList.add("hidden"); closeContextMenu(); }

  function reactMessage(id, emoji) {
    closeContextMenu(); const m = state.msgById.get(id); if (!m) return;
    if (!m.reactions) m.reactions = {};
    if (m.reactions[state.me.userId] === emoji) delete m.reactions[state.me.userId]; else m.reactions[state.me.userId] = emoji;
    renderMessages(false);
    if (!state.isDemo && navigator.onLine) api({ action: "react_message", msgId: id, emoji }).catch(() => {});
  }
  function starMessage(id) {
    const m = state.msgById.get(id); if (!m) return;
    if (!Array.isArray(m.starredBy)) m.starredBy = [];
    const idx = m.starredBy.indexOf(state.me.userId);
    if (idx !== -1) m.starredBy.splice(idx, 1); else m.starredBy.push(state.me.userId);
    renderMessages(false); toast(idx !== -1 ? "Unstarred" : "Starred ⭐", "ok");
    if (!state.isDemo && navigator.onLine) api({ action: "star_message", msgId: id }).catch(() => {});
  }
  function pinMessage(id) {
    const m = state.msgById.get(id); if (!m) return;
    m.isPinned = !m.isPinned; renderChatHeader(); renderMessages(false);
    toast(m.isPinned ? "Pinned 📌" : "Unpinned");
    if (!state.isDemo && navigator.onLine) api({ action: "pin_message", msgId: id }).catch(() => {});
  }
  function showMsgInfo(id) {
    const m = state.msgById.get(id); if (!m) return;
    const readers = (m.readBy || []).filter(uidVal => uidVal !== m.senderId).map(uidVal => (getPeer(uidVal) || { name: uidVal }).name);
    $("msg-info-body").innerHTML = `<div class="studio-section"><div style="font-size:12px;color:var(--text-muted);">Sent</div><div style="font-weight:700;margin-bottom:8px;">${esc(new Date(m.createdAt).toLocaleString("en-IN"))}</div>
      ${m.editedAt?`<div style="font-size:12px;color:var(--text-muted);">Edited</div><div style="font-weight:700;margin-bottom:8px;">${esc(new Date(m.editedAt).toLocaleString("en-IN"))}</div>`:""}
      <div style="font-size:12px;color:var(--text-muted);">Read By (${readers.length})</div><div style="font-weight:700;">${readers.length ? esc(readers.join(", ")) : "Not read yet"}</div></div>`;
    $("modal-msg-info").classList.remove("hidden");
  }
  function deleteForMe(id) {
    state.deletedLocal.add(id);
    localStorage.setItem(LS.DELETED_LOCAL, JSON.stringify(Array.from(state.deletedLocal).slice(-500)));
    rebuildChatIndex(); renderMessages(false); renderSidebar(); toast("Deleted for you.");
  }
  function deleteForAll(id) {
    const m = state.msgById.get(id); if (!m) return;
    m.deletedForAll = true; m.content = ""; m.fileUrl = ""; m.downloadUrl = ""; m.isPinned = false;
    renderChatHeader(); renderMessages(false); renderSidebar();
    if (!state.isDemo && navigator.onLine) api({ action: "delete_message", msgId: id }).catch(() => {});
    toast("Deleted for everyone.");
  }
  function openForward(id) {
    state.forwardMsgId = id;
    const targets = state.users.map(u => ({ type: "dm", id: u.userId, obj: u })).concat(state.groups.map(g => ({ type: "group", id: g.groupId, obj: g })));
    $("forward-list").innerHTML = targets.map(t => `<div class="chat-item" data-ft="${t.type}" data-fi="${esc(t.id)}">${renderAvatarHtml(t.obj, "sm", t.type==="dm")}<div class="chat-item-body"><div class="chat-item-name">${esc(t.obj.name)}</div></div><span style="color:var(--accent);font-weight:700;">Send →</span></div>`).join("");
    $("forward-list").querySelectorAll("[data-fi]").forEach(el => el.addEventListener("click", async () => {
      const m = state.msgById.get(state.forwardMsgId); if (!m) return;
      $("modal-forward").classList.add("hidden");
      if (el.dataset.ft === "group") openGroup(el.dataset.fi); else openChat(el.dataset.fi);
      await queueAndSendMessage({ msgType: m.msgType, content: m.content, fileName: m.fileName, fileMime: m.fileMime, fileUrl: m.fileUrl, downloadUrl: m.downloadUrl, fileSize: m.fileSize });
    }));
    $("modal-forward").classList.remove("hidden");
  }

  // ---------------- Status Stories ----------------
  function openStatusCreator() {
    $("status-text-input").value = "";
    const sw = $("status-bg-swatches");
    sw.innerHTML = STORY_BGS.map((g, i) => `<button type="button" class="story-bg-swatch ${i===0?"active":""}" data-bg="${g}" style="background:${g};"></button>`).join("");
    sw.querySelectorAll(".story-bg-swatch").forEach(b => b.addEventListener("click", () => {
      sw.querySelectorAll(".story-bg-swatch").forEach(x => x.classList.remove("active")); b.classList.add("active"); state.statusBg = b.dataset.bg;
    }));
    $("modal-status").classList.remove("hidden");
  }
  function openStoryViewer(statusId) {
    const st = state.statuses.find(s => s.statusId === statusId); if (!st) return;
    state.currentStoryId = statusId;
    $("story-viewer").classList.remove("hidden");
    setAvatarEl($("sv-avatar"), { name: st.userName, avatarColor: st.userAvatarColor }, false);
    $("sv-name").textContent = st.userName;
    $("sv-time").textContent = formatTime(st.createdAt);
    $("sv-views").textContent = `👁 ${(st.viewers||[]).length}`;
    $("btn-sv-delete").classList.toggle("hidden", st.userId !== state.me.userId && state.me.role !== "admin");
    const stage = $("sv-stage");
    stage.style.background = st.statusType === "image" ? "#000" : (st.bgColor || STORY_BGS[0]);
    stage.innerHTML = st.statusType === "image" ? `<img src="${esc(st.mediaUrl)}" alt="Status">` : `<div class="story-text">${esc(st.content)}</div>`;
    if (!state.isDemo && navigator.onLine) api({ action: "view_status", statusId }).catch(() => {});
    clearTimeout(state.storyTimer);
    const fill = $("story-progress-fill");
    fill.style.transition = "none"; fill.style.width = "0%";
    requestAnimationFrame(() => { fill.style.transition = "width 6s linear"; fill.style.width = "100%"; });
    state.storyTimer = setTimeout(() => $("story-viewer").classList.add("hidden"), 6100);
  }

  // ---------------- Contact / Group Info & Shared Media ----------------
  function openInfoModal() {
    const ck = activeKey(); if (!ck) return;
    const isGrp = !!state.activeGroupId;
    const obj = isGrp ? getGroup(state.activeGroupId) : getPeer(state.activePeerId);
    if (!obj) return;
    $("pinfo-title").textContent = isGrp ? "👥 Group Info" : "ℹ️ Contact Info";
    setAvatarEl($("pinfo-avatar"), obj, !isGrp);
    $("pinfo-name").textContent = obj.name;
    $("pinfo-username").textContent = isGrp ? `${(obj.members||[]).length} members` : `@${obj.username}`;
    $("pinfo-status").textContent = isGrp ? "Group" : formatLastSeen(obj);
    $("pinfo-bio").textContent = obj.bio || "Available";
    $("pinfo-phone-wrap").classList.toggle("hidden", isGrp);
    $("pinfo-phone").textContent = obj.phone || "—";
    $("pinfo-voice-call").classList.toggle("hidden", isGrp);
    $("pinfo-video-call").classList.toggle("hidden", isGrp);
    $("pinfo-block-btn").classList.toggle("hidden", isGrp);
    $("pinfo-members-wrap").classList.toggle("hidden", !isGrp);
    if (isGrp) {
      $("pinfo-members-list").innerHTML = (obj.members||[]).map(id => {
        const u = id === state.me.userId ? state.me : getPeer(id);
        return `<div style="font-size:12.5px;padding:3px 0;">• ${esc(u ? u.name : id)}</div>`;
      }).join("");
    }
    const meta = getMeta(ck);
    $("pinfo-mute-btn").textContent = meta.muted ? "🔔 Unmute" : "🔕 Mute";
    $("pinfo-archive-btn").textContent = meta.archived ? "📤 Unarchive" : "🗄️ Archive";
    $("pinfo-disappear").value = String(meta.disappearDays || 0);
    $("pinfo-block-btn").textContent = isBlocked(state.activePeerId) ? "✓ Unblock" : "🚫 Block";
    state.currentMediaTab = "photos";
    renderSharedMedia();
    $("modal-peer").classList.remove("hidden");
  }

  function renderSharedMedia() {
    const body = $("shared-media-body");
    const msgs = (state.chatIndex.get(activeKey()) || []).filter(m => !m.deletedForAll);
    if (state.currentMediaTab === "photos") {
      const imgs = msgs.filter(m => m.msgType === "image" && (m.fileUrl || m.localPreview));
      body.innerHTML = imgs.length ? `<div class="media-grid">${imgs.map(i => `<img src="${esc(i.fileUrl||i.localPreview)}" data-lb="${esc(i.fileUrl||i.localPreview)}" alt="">`).join("")}</div>` : `<div style="font-size:12px;color:var(--text-muted);">No shared photos.</div>`;
      body.querySelectorAll("[data-lb]").forEach(el => el.addEventListener("click", () => { $("lightbox-img").src = el.dataset.lb; $("lightbox-dl").href = el.dataset.lb; $("modal-lightbox").classList.remove("hidden"); }));
    } else if (state.currentMediaTab === "docs") {
      const docs = msgs.filter(m => m.msgType === "file");
      body.innerHTML = docs.length ? docs.map(d => `<div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12.5px;border-bottom:1px solid var(--divider);"><span>📄 ${esc(d.fileName)}</span><a href="${esc(d.downloadUrl||d.fileUrl||"#")}" target="_blank">⬇️</a></div>`).join("") : `<div style="font-size:12px;color:var(--text-muted);">No shared documents.</div>`;
    } else {
      const links = msgs.filter(m => m.msgType === "text" && /https?:\/\//.test(m.content || ""));
      body.innerHTML = links.length ? links.map(l => `<div style="padding:4px 0;font-size:12px;overflow-wrap:anywhere;">${linkify(esc(l.content))}</div>`).join("") : `<div style="font-size:12px;color:var(--text-muted);">No links yet.</div>`;
    }
  }

  // ---------------- Admin Panel (Approvals, OTP, Users, Broadcast, Server URL, Backup) ----------------
  async function openAdminPanel(defaultTab = "approvals") {
    if (!state.me || state.me.role !== "admin") return;
    $("modal-admin").classList.remove("hidden");
    switchAdminTab(defaultTab);
    await refreshAdmin();
  }
  function switchAdminTab(tab) {
    document.querySelectorAll(".admin-tab[data-atab]").forEach(b => b.classList.toggle("active", b.dataset.atab === tab));
    ["approvals","users","broadcast","global","server","backup"].forEach(k => $("admin-tab-" + k).classList.toggle("hidden", k !== tab));
  }

  async function refreshAdmin() {
    $("admin-server-url-input").value = state.serverUrl || "";
    if (state.isDemo) {
      $("admin-stats").innerHTML = statHtml({ totalUsers: state.users.length + 1, onlineNow: state.users.filter(u=>u.isOnline).length + 1, pendingApprovals: state.demoApprovals.filter(a=>a.status==="pending").length, totalMessages: state.messages.length, totalGroups: state.groups.length });
      renderAdminApprovals(state.demoApprovals, state.demoOtps);
      renderAdminUsers([state.me].concat(state.users));
      renderBroadcastList(state.users);
      fillAdminSettings(state.settings);
      return;
    }
    try {
      const [sRes, aRes, uRes, cfgRes] = await Promise.all([
        api({ action: "admin_stats" }),
        api({ action: "admin_list_approvals" }),
        api({ action: "admin_list_users" }),
        api({ action: "admin_get_settings" })
      ]);
      if (sRes && sRes.ok) {
        $("admin-stats").innerHTML = statHtml(sRes.stats);
        state.pendingApprovalsCount = sRes.stats.pendingApprovals || 0;
        updatePendingBadges();
      }
      if (aRes && aRes.ok) renderAdminApprovals(aRes.approvals || [], aRes.activeOtps || []);
      if (uRes && uRes.ok) { renderAdminUsers(uRes.users || []); renderBroadcastList((uRes.users || []).filter(u => u.userId !== state.me.userId)); }
      if (cfgRes && cfgRes.ok) fillAdminSettings(cfgRes.settings);
    } catch (e) { toast(e.message, "err"); }
  }

  function statHtml(s) {
    return `<div class="stat-card"><div class="stat-num">${s.totalUsers||0}</div><div class="stat-lbl">Users</div></div>
      <div class="stat-card"><div class="stat-num" style="color:var(--online);">${s.onlineNow||0}</div><div class="stat-lbl">Online</div></div>
      <div class="stat-card"><div class="stat-num" style="color:var(--danger);">${s.pendingApprovals||0}</div><div class="stat-lbl">Pending</div></div>
      <div class="stat-card"><div class="stat-num">${s.totalGroups||0}</div><div class="stat-lbl">Groups</div></div>
      <div class="stat-card"><div class="stat-num">${s.totalMessages||0}</div><div class="stat-lbl">Messages</div></div>`;
  }

  function renderAdminApprovals(approvals, otps) {
    const otpBox = $("admin-active-otps");
    if (otps && otps.length) {
      otpBox.classList.remove("hidden");
      otpBox.innerHTML = `<h4>Active Manual OTP Codes (Zero-Cost Mode)</h4>` + otps.map(o => `<div class="user-row"><div class="user-row-info"><div class="user-row-name">${esc(o.name || "New User")}</div><div class="user-row-sub">${esc(o.phone)}</div></div><span class="otp-code-pill">${esc(o.otp)}</span></div>`).join("");
    } else otpBox.classList.add("hidden");

    const listEl = $("admin-approvals-list");
    if (!approvals || !approvals.length) { listEl.innerHTML = `<div class="empty-list">Koi approval request nahi hai.</div>`; return; }
    listEl.innerHTML = approvals.slice(0, 40).map(a => `<div class="user-row">
      <div class="user-row-info">
        <div class="user-row-name">${esc(a.Name || a.name)} <span class="role-tag" style="${(a.Status||a.status)==="pending"?"color:#d97706;background:rgba(245,158,11,0.16);":""}">${esc(a.Status || a.status)}</span></div>
        <div class="user-row-sub">${esc(a.Phone || a.phone)} · ${esc(formatTime(a.RequestedAt || a.requestedAt))}</div>
      </div>
      ${(a.Status||a.status) === "pending" ? `
        <button type="button" class="btn btn-success btn-sm" data-app-uid="${esc(a.UserID||a.userId)}">✅ Approve</button>
        <button type="button" class="btn btn-danger btn-sm" data-rej-uid="${esc(a.UserID||a.userId)}">✕ Reject</button>` : ""}
    </div>`).join("");

    listEl.querySelectorAll("[data-app-uid]").forEach(b => b.addEventListener("click", async () => {
      if (state.isDemo) {
        const hit = state.demoApprovals.find(x => x.userId === b.dataset.appUid);
        if (hit) hit.status = "approved";
        state.pendingApprovalsCount = state.demoApprovals.filter(x => x.status === "pending").length;
        updatePendingBadges(); refreshAdmin(); toast("Demo user Approved! ✅", "ok"); return;
      }
      const res = await api({ action: "admin_approve_user", userId: b.dataset.appUid, allowChatWithAll: true });
      if (res && res.ok) { toast("User Approved! Chat access de diya gaya ✅", "ok"); refreshAdmin(); syncNow(); }
      else toast((res && res.error) || "Failed", "err");
    }));
    listEl.querySelectorAll("[data-rej-uid]").forEach(b => b.addEventListener("click", async () => {
      if (state.isDemo) {
        const hit = state.demoApprovals.find(x => x.userId === b.dataset.rejUid);
        if (hit) hit.status = "rejected";
        state.pendingApprovalsCount = state.demoApprovals.filter(x => x.status === "pending").length;
        updatePendingBadges(); refreshAdmin(); toast("Rejected."); return;
      }
      const reason = prompt("Reject reason (optional):", "Verification incomplete") || "Rejected by Admin";
      const res = await api({ action: "admin_reject_user", userId: b.dataset.rejUid, reason });
      if (res && res.ok) { toast("Request rejected."); refreshAdmin(); }
    }));
  }

  function renderAdminUsers(users) {
    const box = $("admin-users-list");
    box.innerHTML = users.map(u => `<div class="user-row">
      ${renderAvatarHtml(u, "sm", true)}
      <div class="user-row-info">
        <div class="user-row-name">${esc(u.name)} <span class="role-tag">${esc(u.role)}</span> ${u.tag ? `<span class="client-tag" style="background:${TAG_COLORS[u.tag]||"#0d9488"};">${esc(u.tag)}</span>` : ""}</div>
        <div class="user-row-sub">@${esc(u.username)} ${u.phone ? "· " + esc(u.phone) : ""}</div>
      </div>
      <button class="btn btn-secondary btn-sm" type="button" data-share-u="${esc(u.username)}" title="Share App Link">📤</button>
      <button class="btn btn-secondary btn-sm" type="button" data-edit-u='${esc(JSON.stringify(u))}'>Edit</button>
      ${u.userId !== state.me.userId ? `<button class="btn btn-danger btn-sm" type="button" data-del-u="${esc(u.userId)}">🗑️</button>` : ""}
    </div>`).join("");
    box.querySelectorAll("[data-share-u]").forEach(b => b.addEventListener("click", () => {
      const txt = `ApnaSuhil Chat join karein!\nLink: ${location.origin + location.pathname}\nLogin Username: ${b.dataset.shareU} (ya apna Mobile Number + OTP se login karein!)`;
      navigator.clipboard.writeText(txt).then(() => toast("Invite copied! WhatsApp par paste karein.", "ok")).catch(() => toast(txt));
    }));
    box.querySelectorAll("[data-edit-u]").forEach(b => b.addEventListener("click", () => openAdminUserForm(JSON.parse(b.dataset.editU))));
    box.querySelectorAll("[data-del-u]").forEach(b => b.addEventListener("click", async () => {
      if (!confirm("User delete karein?")) return;
      if (state.isDemo) { state.users = state.users.filter(x => x.userId !== b.dataset.delU); refreshAdmin(); renderSidebar(); return; }
      const r = await api({ action: "admin_delete_user", userId: b.dataset.delU });
      if (r && r.ok) { toast("User deleted."); refreshAdmin(); syncNow(); }
    }));
  }

  function renderBroadcastList(users) {
    $("bc-users-list").innerHTML = users.map(u => `<label class="check-row"><input type="checkbox" class="bc-cb" value="${esc(u.userId)}" checked><span>${esc(u.name)} ${u.tag ? `(${esc(u.tag)})` : ""}</span></label>`).join("");
  }

  function openAdminUserForm(u = null) {
    $("admin-user-form-wrap").classList.remove("hidden");
    $("admin-uf-title").textContent = u ? `Edit: ${u.name}` : "Add New Client / Friend";
    $("auf-id").value = u ? u.userId : ""; $("auf-name").value = u ? u.name : "";
    $("auf-username").value = u ? u.username : ""; $("auf-password").value = "";
    $("auf-role").value = u ? u.role : "user"; $("auf-phone").value = u ? (u.phone||"") : "";
    $("auf-tag").value = u ? (u.tag||"") : ""; $("auf-bio").value = u ? (u.bio||"") : "";
    $("auf-chatall").classList.toggle("on", u ? u.allowChatWithAll !== false : true);
    $("auf-active").classList.toggle("on", u ? u.active !== false : true);
  }

  function fillAdminSettings(s) {
    if (!s) return;
    $("aset-name").value = s.AppName || "ApnaSuhil Chat";
    $("aset-tagline").value = s.BrandTagline || "";
    $("aset-maxmb").value = s.MaxUploadMB || 8;
    $("aset-poll").value = s.PollingMs || 2200;
    $("aset-allowall").classList.toggle("on", s.AllowUserToUser !== false);
    $("aset-otp-allow").classList.toggle("on", s.AllowOtpRegistration !== false);
    $("aset-require-approval").classList.toggle("on", s.RequireAdminApproval !== false);
    $("aset-sms-provider").value = s.SmsProvider || "none";
    $("aset-sms-key").value = s.SmsApiKey || "";
    $("aset-sms-tpl").value = s.SmsTemplateId || "";
    $("aset-webhook-url").value = s.WebhookUrl || "";
    $("aset-admin-email").value = s.AdminEmail || "";
    $("aset-tg-chat").value = s.TelegramChatId || "";
    $("aset-tg-token").value = s.TelegramBotToken || "";
    $("aset-test-otp").classList.toggle("on", !!s.ShowOtpInAppForTesting);
    $("aset-turn-url").value = s.TurnUrl || "";
    $("aset-turn-user").value = s.TurnUser || "";
    $("aset-turn-pass").value = s.TurnPass || "";
  }

  function renderQuickRepliesManager() {
    $("qr-list").innerHTML = state.quickReplies.map((r, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;font-size:12px;border-bottom:1px solid var(--divider);"><span><strong>${esc(r.cmd)}</strong>: ${esc(r.text.slice(0,45))}...</span><button type="button" class="btn btn-danger btn-sm" data-dqr="${i}" style="padding:2px 7px;">✕</button></div>`).join("");
    $("qr-list").querySelectorAll("[data-dqr]").forEach(b => b.addEventListener("click", () => {
      state.quickReplies.splice(Number(b.dataset.dqr), 1);
      localStorage.setItem(LS.QR, JSON.stringify(state.quickReplies));
      renderQuickRepliesManager();
    }));
  }

  function closeAllModals() { document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.add("hidden")); stopCamStream(); closePopovers(); }

  function buildEmojiPicker() {
    const cats = Object.keys(EMOJIS);
    const render = (cat) => {
      $("emoji-cats").querySelectorAll(".emoji-cat-btn").forEach(b => b.classList.toggle("active", b.dataset.cat === cat));
      $("emoji-grid").innerHTML = EMOJIS[cat].map(e => `<button type="button" class="emoji-btn">${e}</button>`).join("");
      $("emoji-grid").querySelectorAll(".emoji-btn").forEach(b => b.addEventListener("click", () => { $("msg-input").value += b.textContent; autoSizeTextarea(); updateSendOrMicIcon(); $("msg-input").focus(); }));
    };
    $("emoji-cats").innerHTML = cats.map(c => `<button type="button" class="emoji-cat-btn" data-cat="${c}">${c}</button>`).join("");
    $("emoji-cats").querySelectorAll(".emoji-cat-btn").forEach(b => b.addEventListener("click", () => render(b.dataset.cat)));
    render(cats[0]);
  }

  // ---------------- Event Wiring ----------------
  function bindEvents() {
    document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => $(b.dataset.close).classList.add("hidden")));
    document.querySelectorAll(".modal-backdrop").forEach(bd => bd.addEventListener("click", e => { if (e.target === bd) { if (bd.id === "modal-camera") closeCameraModal(); else bd.classList.add("hidden"); } }));
    document.addEventListener("click", e => {
      if (!e.target.closest("#attach-popover") && !e.target.closest("#btn-attach")) $("attach-popover").classList.add("hidden");
      if (!e.target.closest("#emoji-popover") && !e.target.closest("#btn-emoji")) $("emoji-popover").classList.add("hidden");
      if (!e.target.closest("#ctx-menu") && !e.target.closest("[data-open-ctx]")) closeContextMenu();
    });

    // PIN Keypad
    $("pin-pad").querySelectorAll("[data-k]").forEach(btn => btn.addEventListener("click", async () => {
      const k = btn.dataset.k;
      if (k === "clr") state.pinBuffer = "";
      else if (k === "del") state.pinBuffer = state.pinBuffer.slice(0, -1);
      else if (state.pinBuffer.length < 4) state.pinBuffer += k;
      updatePinDots();
      if (state.pinBuffer.length === 4) {
        const h = await hashPin(state.pinBuffer);
        if (h === localStorage.getItem(LS.PIN_HASH)) { state.pinUnlocked = true; $("pin-lock-overlay").classList.add("hidden"); }
        else { $("pin-msg").textContent = "❌ Galat PIN — dobara try karein"; state.pinBuffer = ""; setTimeout(updatePinDots, 150); }
      }
    }));
    $("btn-pin-logout").addEventListener("click", doLocalLogout);

    // Owner-only hidden setup modal (?admin_setup=1)
    $("btn-owner-save-server").addEventListener("click", () => {
      const u = $("owner-server-url").value.trim();
      if (!u) return;
      state.serverUrl = u; localStorage.setItem(LS.ADMIN_URL_OVERRIDE, u);
      $("modal-owner-server").classList.add("hidden");
      pingServerSilent(); toast("Server connected!", "ok");
    });

    // Auth Tabs
    $("tab-otp").addEventListener("click", () => switchAuthTab("otp"));
    $("tab-login").addEventListener("click", () => switchAuthTab("login"));
    $("tab-setup").addEventListener("click", () => switchAuthTab("setup"));

    // Mobile OTP Send
    const doSendOtp = async () => {
      const errEl = $("auth-error"); errEl.classList.add("hidden");
      const rawNum = $("otp-phone").value.replace(/\D/g, "");
      const cc = $("otp-cc").value.trim() || "+91";
      const name = $("otp-name").value.trim();
      if (rawNum.length < 10) { errEl.textContent = "Valid 10-digit mobile number daalein."; errEl.classList.remove("hidden"); return; }
      state.otpPhoneFull = cc + rawNum.slice(-10);

      if (!state.serverUrl) {
        // Offer instant Demo OTP preview cleanly without exposing server URL!
        $("otp-step-phone").classList.add("hidden");
        $("otp-step-verify").classList.remove("hidden");
        $("otp-hint-box").textContent = "Demo OTP Mode: Enter 123456 to test Mobile OTP + Admin Approval flow.";
        startOtpCountdown();
        return;
      }
      $("btn-send-otp").disabled = true; $("btn-send-otp").textContent = "Sending...";
      try {
        const res = await api({ action: "send_otp", phone: state.otpPhoneFull, name });
        if (!res || !res.ok) throw new Error((res && res.error) || "OTP failed");
        $("otp-step-phone").classList.add("hidden");
        $("otp-step-verify").classList.remove("hidden");
        $("otp-hint-box").innerHTML = esc(res.message) + (res.testOtp ? `<br><strong>Test OTP: ${esc(res.testOtp)}</strong>` : "");
        startOtpCountdown();
      } catch (e) { errEl.textContent = e.message; errEl.classList.remove("hidden"); }
      finally { $("btn-send-otp").disabled = false; $("btn-send-otp").textContent = t("sendOtpBtn"); }
    };
    $("btn-send-otp").addEventListener("click", doSendOtp);
    $("btn-otp-resend").addEventListener("click", doSendOtp);
    $("btn-otp-change-num").addEventListener("click", () => { $("otp-step-verify").classList.add("hidden"); $("otp-step-phone").classList.remove("hidden"); });

    // Mobile OTP Verify
    $("form-otp").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = $("auth-error"); errEl.classList.add("hidden");
      const code = $("otp-code").value.replace(/\D/g, "");
      const name = $("otp-name").value.trim() || "New User";
      if (code.length !== 6) { errEl.textContent = "6-digit OTP daalein."; errEl.classList.remove("hidden"); return; }

      if (!state.serverUrl) {
        if (code !== "123456") { errEl.textContent = "Demo OTP is 123456"; errEl.classList.remove("hidden"); return; }
        showPendingScreen({ isDemoPending: true, name, phone: state.otpPhoneFull });
        return;
      }
      $("btn-verify-otp").disabled = true; $("btn-verify-otp").textContent = "Verifying...";
      try {
        const res = await api({ action: "verify_otp", phone: state.otpPhoneFull, otp: code, name });
        if (!res || !res.ok) throw new Error((res && res.error) || "OTP verify failed");
        if (res.approved && res.token) {
          state.isDemo = false; state.token = res.token; state.me = res.user; state.settings = res.settings || state.settings;
          localStorage.setItem(LS.TOKEN, res.token); localStorage.setItem(LS.USER, JSON.stringify(res.user)); localStorage.setItem(LS.SETTINGS, JSON.stringify(state.settings));
          await hydrateFromDB(); showAppView(); toast("Login successful! ✓", "ok");
        } else {
          showPendingScreen({ approvalToken: res.approvalToken, name: res.name, phone: res.phone });
        }
      } catch (err) { errEl.textContent = err.message; errEl.classList.remove("hidden"); }
      finally { $("btn-verify-otp").disabled = false; $("btn-verify-otp").textContent = t("verifyOtpBtn"); }
    });

    $("btn-check-approval-now").addEventListener("click", () => checkApprovalNow(true));
    $("btn-cancel-pending").addEventListener("click", () => { stopApprovalPolling(); state.pendingApproval = null; localStorage.removeItem(LS.PENDING); switchAuthTab("otp"); });
    $("btn-demo-approve-self").addEventListener("click", () => { stopApprovalPolling(); state.pendingApproval = null; localStorage.removeItem(LS.PENDING); enterDemoMode(); });

    // Password Login
    $("form-login").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = $("auth-error"); errEl.classList.add("hidden");
      if (!state.serverUrl) { errEl.textContent = "Demo mode try karein ya Admin config.js setup karein."; errEl.classList.remove("hidden"); return; }
      $("btn-login-submit").disabled = true;
      try {
        const res = await api({ action: "login", username: $("login-username").value.trim(), password: $("login-password").value });
        if (!res || !res.ok) throw new Error((res && res.error) || "Login failed");
        state.isDemo = false; localStorage.removeItem(LS.DEMO);
        state.token = res.token; state.me = res.user; state.settings = res.settings || state.settings;
        localStorage.setItem(LS.TOKEN, res.token); localStorage.setItem(LS.USER, JSON.stringify(res.user)); localStorage.setItem(LS.SETTINGS, JSON.stringify(state.settings));
        await hydrateFromDB(); showAppView(); toast(`Welcome, ${res.user.name}!`, "ok");
      } catch (err) { errEl.textContent = err.message; errEl.classList.remove("hidden"); }
      finally { $("btn-login-submit").disabled = false; }
    });

    // First-time Admin Setup
    $("form-setup").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = $("auth-error"); errEl.classList.add("hidden");
      try {
        const res = await api({ action: "setup_admin", name: $("setup-name").value.trim(), username: $("setup-username").value.trim(), phone: $("setup-phone").value.trim(), password: $("setup-password").value });
        if (!res || !res.ok) throw new Error((res && res.error) || "Setup failed");
        state.token = res.token; state.me = res.user; state.settings = res.settings || state.settings;
        localStorage.setItem(LS.TOKEN, res.token); localStorage.setItem(LS.USER, JSON.stringify(res.user));
        showAppView(); toast("Admin created! 🛡️", "ok");
      } catch (err) { errEl.textContent = err.message; errEl.classList.remove("hidden"); }
    });

    $("btn-demo-mode").addEventListener("click", enterDemoMode);

    // Language & Sound
    const flipLang = () => { state.lang = state.lang === "hi" ? "en" : "hi"; localStorage.setItem(LS.LANG, state.lang); applyLang(); };
    $("btn-auth-lang").addEventListener("click", flipLang);
    $("btn-toggle-lang").addEventListener("click", flipLang);
    $("btn-toggle-sound").addEventListener("click", () => { state.muted = !state.muted; localStorage.setItem(LS.MUTE, state.muted?"1":"0"); $("btn-toggle-sound").textContent = state.muted?"🔕":"🔔"; });

    // Theme Studio
    ["btn-auth-theme","btn-open-themes","btn-chat-theme"].forEach(id => $(id).addEventListener("click", () => $("modal-theme").classList.remove("hidden")));
    ["accent","accent2","bubbleOut","bubbleOutText","bubbleIn","bubbleInText","bg1","bg2","bg3"].forEach(k => {
      const id = "cust-" + k.replace(/[A-Z]/g, m => "-" + m.toLowerCase());
      if ($(id)) $(id).addEventListener("input", e => applyTheme(Object.assign({}, state.theme, { [k]: e.target.value }), true));
    });
    $("cust-surface").addEventListener("change", e => applyTheme(Object.assign({}, state.theme, { surface: e.target.value }), true));
    $("cust-font").addEventListener("change", e => applyTheme(Object.assign({}, state.theme, { fontKey: e.target.value }), true));
    [["cust-wp-opacity","wpOpacity"],["cust-wp-dim","wpDim"],["cust-blur","blur"],["cust-alpha","alpha"],["cust-radius","radius"],["cust-fontsize","fontSize"]].forEach(([id, k]) => $(id).addEventListener("input", e => applyTheme(Object.assign({}, state.theme, { [k]: Number(e.target.value) }), true)));
    document.querySelectorAll("#pattern-chips .pattern-chip").forEach(c => c.addEventListener("click", () => applyTheme(Object.assign({}, state.theme, { pattern: c.dataset.pattern }), true)));
    $("btn-upload-wallpaper").addEventListener("click", () => $("input-wallpaper-file").click());
    $("input-wallpaper-file").addEventListener("change", async e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      const { dataUrl } = await compressImage(f, 1600, 0.78);
      state.customWallpaperUrl = dataUrl; await window.ChatDB.kvSet("customWallpaper", dataUrl);
      applyTheme(Object.assign({}, state.theme, { wpDim: Math.max(12, state.theme.wpDim) }), true); toast("Wallpaper saved!", "ok");
    });
    $("btn-clear-wallpaper").addEventListener("click", async () => { state.customWallpaperUrl = null; await window.ChatDB.kvDel("customWallpaper"); applyTheme(Object.assign({}, state.theme, { wpDim: 0 }), true); });
    $("btn-export-theme").addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(state.theme,null,2)],{type:"application/json"})); a.download = "ApnaSuhil_Theme.json"; a.click(); });
    $("btn-import-theme").addEventListener("click", () => $("input-theme-import").click());
    $("input-theme-import").addEventListener("change", async e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      try { applyTheme(Object.assign(defaultTheme(), JSON.parse(await f.text())), true); toast("Theme imported!", "ok"); } catch (_) { toast("Invalid JSON", "err"); }
    });
    $("btn-reset-theme").addEventListener("click", async () => { state.customWallpaperUrl = null; await window.ChatDB.kvDel("customWallpaper"); applyTheme(defaultTheme("crystal-light"), true); });
    $("btn-sync-theme").addEventListener("click", async () => {
      $("modal-theme").classList.add("hidden");
      if (!state.isDemo && state.token && navigator.onLine) await api({ action: "save_theme", theme: state.theme }).catch(() => {});
      toast("Theme saved & synced ☁️", "ok");
    });

    // Sidebar Tabs, Filters & Search
    document.querySelectorAll(".nav-tab").forEach(tab => tab.addEventListener("click", () => {
      document.querySelectorAll(".nav-tab").forEach(x => x.classList.remove("active")); tab.classList.add("active");
      state.activeTab = tab.dataset.tab; renderSidebar();
    }));
    document.querySelectorAll("#filter-chips .filter-chip").forEach(c => c.addEventListener("click", () => {
      document.querySelectorAll("#filter-chips .filter-chip").forEach(x => x.classList.remove("active")); c.classList.add("active");
      state.chatFilter = c.dataset.filter; renderSidebar();
    }));
    $("sidebar-search").addEventListener("input", e => { state.sidebarQuery = e.target.value; renderSidebar(); });

    // New Group
    $("btn-new-group").addEventListener("click", () => {
      $("grp-name").value = ""; $("grp-bio").value = "";
      $("grp-members-list").innerHTML = state.users.map(u => `<label class="check-row"><input type="checkbox" class="grp-cb" value="${esc(u.userId)}"><span>${esc(u.name)} (@${esc(u.username)})</span></label>`).join("");
      $("modal-group").classList.remove("hidden");
    });
    $("btn-save-group").addEventListener("click", async () => {
      const name = $("grp-name").value.trim(); if (!name) { toast("Group name required", "err"); return; }
      const members = Array.from(document.querySelectorAll(".grp-cb:checked")).map(c => c.value);
      if (state.isDemo) {
        const g = { groupId: uid("g"), name, bio: $("grp-bio").value.trim(), avatarColor: AVATAR_COLORS[Math.floor(Math.random()*AVATAR_COLORS.length)], members: Array.from(new Set([state.me.userId].concat(members))), createdBy: state.me.userId, createdAt: new Date().toISOString() };
        state.groups.push(g); $("modal-group").classList.add("hidden"); renderSidebar(); openGroup(g.groupId); toast("Group created!", "ok"); return;
      }
      const r = await api({ action: "create_group", name, bio: $("grp-bio").value.trim(), members });
      if (r && r.ok) { state.groups.push(r.group); $("modal-group").classList.add("hidden"); renderSidebar(); openGroup(r.group.groupId); toast("Group created!", "ok"); }
      else toast((r && r.error) || "Failed", "err");
    });

    // Status Post & Viewer
    $("btn-status-pick-img").addEventListener("click", () => $("input-status-file").click());
    $("input-status-file").addEventListener("change", async e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      const { dataUrl, mimeType } = await compressImage(f, 1080, 0.78);
      let url = dataUrl;
      if (!state.isDemo) {
        const up = await api({ action: "upload_file", dataBase64: dataUrl, fileName: `status_${Date.now()}.jpg`, mimeType });
        if (up && up.ok) url = up.viewUrl;
      }
      const st = { statusType: "image", mediaUrl: url, content: $("status-text-input").value.trim() };
      if (state.isDemo) { state.statuses.unshift(Object.assign({ statusId: uid("st"), userId: state.me.userId, userName: state.me.name, userAvatarColor: state.me.avatarColor, viewers: [state.me.userId], createdAt: new Date().toISOString() }, st)); }
      else { const r = await api(Object.assign({ action: "post_status" }, st)); if (r && r.ok) state.statuses.unshift(r.status); }
      $("modal-status").classList.add("hidden"); renderSidebar(); toast("Photo Status posted!", "ok");
    });
    $("btn-post-status").addEventListener("click", async () => {
      const txt = $("status-text-input").value.trim(); if (!txt) return;
      if (state.isDemo) {
        state.statuses.unshift({ statusId: uid("st"), userId: state.me.userId, userName: state.me.name, userAvatarColor: state.me.avatarColor, statusType: "text", content: txt, bgColor: state.statusBg, viewers: [state.me.userId], createdAt: new Date().toISOString() });
      } else {
        const r = await api({ action: "post_status", statusType: "text", content: txt, bgColor: state.statusBg });
        if (r && r.ok) state.statuses.unshift(r.status);
      }
      $("modal-status").classList.add("hidden"); renderSidebar(); toast("Status posted!", "ok");
    });
    $("btn-sv-close").addEventListener("click", () => { clearTimeout(state.storyTimer); $("story-viewer").classList.add("hidden"); });
    $("btn-sv-delete").addEventListener("click", async () => {
      const id = state.currentStoryId; clearTimeout(state.storyTimer); $("story-viewer").classList.add("hidden");
      state.statuses = state.statuses.filter(s => s.statusId !== id); renderSidebar();
      if (!state.isDemo) api({ action: "delete_status", statusId: id }).catch(() => {});
      toast("Status deleted.");
    });

    // Chat Header & Actions
    $("btn-back-list").addEventListener("click", () => { $("app-shell").classList.remove("chat-open"); state.activePeerId = null; state.activeGroupId = null; renderSidebar(); });
    $("btn-open-peer-info").addEventListener("click", openInfoModal);
    $("btn-voice-call").addEventListener("click", () => { const p = getPeer(state.activePeerId); if (p) state.callEngine.startOutgoing(p, "audio"); });
    $("btn-video-call").addEventListener("click", () => { const p = getPeer(state.activePeerId); if (p) state.callEngine.startOutgoing(p, "video"); });
    $("btn-chat-pin-thread").addEventListener("click", () => { const k = activeKey(); if (!k) return; state.chatMeta[k] = Object.assign({}, getMeta(k), { pinned: !getMeta(k).pinned }); saveMeta(); renderChatHeader(); renderSidebar(); });
    $("pinned-bar").addEventListener("click", e => { if (!e.target.closest("#btn-unpin-banner")) scrollToMessage($("pinned-bar").dataset.msgId); });
    $("btn-unpin-banner").addEventListener("click", () => { if ($("pinned-bar").dataset.msgId) pinMessage($("pinned-bar").dataset.msgId); });
    $("btn-chat-search").addEventListener("click", () => { $("chat-search-bar").classList.toggle("hidden"); if (!$("chat-search-bar").classList.contains("hidden")) $("chat-search-input").focus(); });
    $("btn-close-chat-search").addEventListener("click", () => { state.chatSearchQuery = ""; $("chat-search-input").value = ""; $("chat-search-bar").classList.add("hidden"); renderMessages(true); });
    $("chat-search-input").addEventListener("input", e => { state.chatSearchQuery = e.target.value; renderMessages(false); });
    $("messages-scroll").addEventListener("scroll", updateScrollFab);
    $("scroll-bottom-btn").addEventListener("click", () => { $("messages-scroll").scrollTop = $("messages-scroll").scrollHeight; });

    // Info Modal controls
    $("pinfo-voice-call").addEventListener("click", () => { $("modal-peer").classList.add("hidden"); const p = getPeer(state.activePeerId); if (p) state.callEngine.startOutgoing(p, "audio"); });
    $("pinfo-video-call").addEventListener("click", () => { $("modal-peer").classList.add("hidden"); const p = getPeer(state.activePeerId); if (p) state.callEngine.startOutgoing(p, "video"); });
    $("pinfo-mute-btn").addEventListener("click", () => { const k = activeKey(); state.chatMeta[k] = Object.assign({}, getMeta(k), { muted: !getMeta(k).muted }); saveMeta(); $("pinfo-mute-btn").textContent = getMeta(k).muted?"🔔 Unmute":"🔕 Mute"; renderSidebar(); });
    $("pinfo-archive-btn").addEventListener("click", () => { const k = activeKey(); state.chatMeta[k] = Object.assign({}, getMeta(k), { archived: !getMeta(k).archived }); saveMeta(); $("modal-peer").classList.add("hidden"); renderSidebar(); toast(getMeta(k).archived?"Archived":"Unarchived"); });
    $("pinfo-disappear").addEventListener("change", e => { const k = activeKey(); state.chatMeta[k] = Object.assign({}, getMeta(k), { disappearDays: Number(e.target.value) }); saveMeta(); toast("Disappearing timer updated."); });
    $("pinfo-export-txt").addEventListener("click", () => {
      const msgs = state.chatIndex.get(activeKey()) || [];
      const txt = msgs.map(m => `[${new Date(m.createdAt).toLocaleString("en-IN")}] ${m.senderId===state.me.userId?"Me":((getPeer(m.senderId)||{}).name||"User")}: ${messagePreview(m)}`).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt],{type:"text/plain"})); a.download = "Chat_Export.txt"; a.click();
    });
    $("pinfo-clear-chat").addEventListener("click", () => {
      if (!confirm("Is device se chat clear karein?")) return;
      (state.chatIndex.get(activeKey()) || []).forEach(m => state.deletedLocal.add(m.msgId));
      localStorage.setItem(LS.DELETED_LOCAL, JSON.stringify(Array.from(state.deletedLocal).slice(-500)));
      rebuildChatIndex(); renderMessages(true); renderSidebar(); $("modal-peer").classList.add("hidden"); toast("Chat cleared locally.");
    });
    $("pinfo-block-btn").addEventListener("click", async () => {
      if (!state.activePeerId) return;
      if (!Array.isArray(state.me.blocked)) state.me.blocked = [];
      const i = state.me.blocked.indexOf(state.activePeerId);
      if (i !== -1) state.me.blocked.splice(i, 1); else state.me.blocked.push(state.activePeerId);
      $("pinfo-block-btn").textContent = i !== -1 ? "🚫 Block" : "✓ Unblock";
      if (!state.isDemo) api({ action: "toggle_block", targetUserId: state.activePeerId }).catch(() => {});
      toast(i !== -1 ? "Unblocked" : "Blocked");
    });
    document.querySelectorAll("[data-mtab]").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("[data-mtab]").forEach(x => x.classList.remove("active")); b.classList.add("active");
      state.currentMediaTab = b.dataset.mtab; renderSharedMedia();
    }));

    // Composer, Drag-and-Drop, Clipboard Paste (Ctrl+V Screenshot!)
    const inp = $("msg-input");
    inp.addEventListener("input", () => {
      autoSizeTextarea(); updateSendOrMicIcon(); checkSlashTemplates();
      if (activeKey()) state.drafts[activeKey()] = inp.value;
      if (!state.isDemo && state.activePeerId && navigator.onLine) {
        const now = Date.now();
        if (now - state.lastTypingSent > 2200) { state.lastTypingSent = now; api({ action: "typing", to: state.activePeerId, isTyping: true }).catch(() => {}); }
        clearTimeout(state.typingTimer);
        state.typingTimer = setTimeout(() => api({ action: "typing", to: state.activePeerId, isTyping: false }).catch(() => {}), 3000);
      }
    });
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && window.innerWidth >= 768) { e.preventDefault(); handleSendText(); } });
    inp.addEventListener("paste", e => {
      const items = (e.clipboardData && e.clipboardData.items) || [];
      for (const it of items) {
        if (it.type.startsWith("image/")) { const f = it.getAsFile(); if (f) { sendPhotoFile(f); toast("Screenshot attached!", "ok"); } }
      }
    });

    const cp = $("chat-panel");
    cp.addEventListener("dragover", e => { e.preventDefault(); if (activeKey()) $("drop-overlay").classList.remove("hidden"); });
    cp.addEventListener("dragleave", e => { if (e.target === cp) $("drop-overlay").classList.add("hidden"); });
    cp.addEventListener("drop", async e => {
      e.preventDefault(); $("drop-overlay").classList.add("hidden");
      if (!activeKey()) return;
      for (const f of e.dataTransfer.files) await sendAnyFile(f);
    });

    $("btn-cancel-reply").addEventListener("click", () => { state.replyTo = null; state.editingMsgId = null; hideReplyBar(); });
    $("btn-send-or-mic").addEventListener("click", () => { if (state.mediaRecorder) stopVoiceRec(false); else if (inp.value.trim()) handleSendText(); else startVoiceRec(); });
    $("btn-rec-cancel").addEventListener("click", () => stopVoiceRec(true));
    $("btn-attach").addEventListener("click", e => { e.stopPropagation(); $("emoji-popover").classList.add("hidden"); $("attach-popover").classList.toggle("hidden"); });
    $("btn-emoji").addEventListener("click", e => { e.stopPropagation(); $("attach-popover").classList.add("hidden"); $("emoji-popover").classList.toggle("hidden"); });
    $("btn-quick-cam").addEventListener("click", openCameraModal);
    $("att-camera").addEventListener("click", openCameraModal);
    $("att-photo").addEventListener("click", () => { closePopovers(); $("input-photo-file").click(); });
    $("att-video").addEventListener("click", () => { closePopovers(); $("input-video-file").click(); });
    $("att-doc").addEventListener("click", () => { closePopovers(); $("input-doc-file").click(); });
    $("att-location").addEventListener("click", shareLocation);
    $("att-voice").addEventListener("click", () => { closePopovers(); startVoiceRec(); });

    ["input-photo-file","input-doc-file","input-video-file","input-camera-fallback"].forEach(id => {
      $(id).addEventListener("change", async e => {
        const files = Array.from(e.target.files || []); e.target.value = "";
        for (const f of files) await sendAnyFile(f);
      });
    });

    // Camera Modal
    $("btn-close-camera").addEventListener("click", closeCameraModal);
    $("btn-cam-flip").addEventListener("click", () => { state.camFacing = state.camFacing === "user" ? "environment" : "user"; startCamStream(); });
    $("btn-cam-fallback").addEventListener("click", () => { closeCameraModal(); $("input-camera-fallback").click(); });
    $("btn-cam-snap").addEventListener("click", () => {
      const v = $("cam-video"), c = document.createElement("canvas");
      c.width = v.videoWidth || 640; c.height = v.videoHeight || 480;
      c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      $("cam-preview").src = c.toDataURL("image/jpeg", 0.85);
      $("cam-preview").classList.remove("hidden"); $("cam-video").classList.add("hidden");
      $("cam-live-controls").classList.add("hidden"); $("cam-review-controls").classList.remove("hidden"); $("cam-caption-wrap").classList.remove("hidden");
      c.toBlob(b => { state.camBlob = b; }, "image/jpeg", 0.85);
    });
    $("btn-cam-retake").addEventListener("click", () => { $("cam-preview").classList.add("hidden"); $("cam-video").classList.remove("hidden"); $("cam-live-controls").classList.remove("hidden"); $("cam-review-controls").classList.add("hidden"); $("cam-caption-wrap").classList.add("hidden"); });
    $("btn-cam-send").addEventListener("click", async () => { if (!state.camBlob) return; const cap = $("cam-caption").value.trim(), b = state.camBlob; closeCameraModal(); await sendPhotoFile(b, cap); });

    // Context Menu
    $("ctx-reacts").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { if (state.ctxMsgId) reactMessage(state.ctxMsgId, b.dataset.emoji); }));
    $("ctx-menu").querySelectorAll(".ctx-item").forEach(it => it.addEventListener("click", () => {
      const id = state.ctxMsgId, act = it.dataset.act; closeContextMenu();
      const m = state.msgById.get(id); if (!m) return;
      if (act === "reply") setReply(m);
      else if (act === "edit") setEdit(m);
      else if (act === "copy") navigator.clipboard.writeText(m.content || m.fileUrl || "").then(() => toast("Copied!", "ok"));
      else if (act === "star") starMessage(id);
      else if (act === "pin") pinMessage(id);
      else if (act === "info") showMsgInfo(id);
      else if (act === "forward") openForward(id);
      else if (act === "delete-me") deleteForMe(id);
      else if (act === "delete") deleteForAll(id);
    }));

    // Pro Video Call + Beauty Filter Controls
    $("btn-call-accept").addEventListener("click", () => state.callEngine.acceptIncoming());
    $("btn-call-reject").addEventListener("click", () => state.callEngine.rejectIncoming());
    $("btn-call-hangup").addEventListener("click", () => state.callEngine.endCall(true));
    $("btn-mini-hangup").addEventListener("click", e => { e.stopPropagation(); state.callEngine.endCall(true); });
    $("mini-call-bar").addEventListener("click", () => state.callEngine.setMinimized(false));
    $("btn-call-minimize").addEventListener("click", () => state.callEngine.setMinimized(true));
    $("btn-call-mute").addEventListener("click", () => state.callEngine.toggleMute());
    $("btn-call-cam").addEventListener("click", () => state.callEngine.toggleCamera());
    $("btn-call-flip").addEventListener("click", () => state.callEngine.switchCamera());
    $("btn-call-screen").addEventListener("click", () => state.callEngine.toggleScreenShare());
    $("btn-call-hold").addEventListener("click", () => state.callEngine.toggleHold());
    $("btn-call-record").addEventListener("click", () => { const on = state.callEngine.toggleRecording(); toast(on ? "● Recording started (Local WebM)" : "Recording saved!"); });
    $("btn-call-snap").addEventListener("click", () => {
      const url = state.callEngine.captureSnapshot("remote");
      if (!url) { toast("No video frame yet.", "err"); return; }
      const a = document.createElement("a"); a.href = url; a.download = `VideoCall_Snap_${Date.now()}.jpg`; a.click();
      toast("Snapshot saved 📸", "ok");
    });
    $("btn-call-fx").addEventListener("click", () => $("fx-drawer").classList.toggle("hidden"));
    $("btn-close-fx").addEventListener("click", () => $("fx-drawer").classList.add("hidden"));
    $("call-react-strip").querySelectorAll("[data-creact]").forEach(b => b.addEventListener("click", () => state.callEngine.sendReaction(b.dataset.creact)));

    // Video FX Drawer Controls
    $("fx-beauty-chips").querySelectorAll("[data-beauty]").forEach(b => b.addEventListener("click", () => {
      $("fx-beauty-chips").querySelectorAll("[data-beauty]").forEach(x => x.classList.remove("active")); b.classList.add("active");
      state.videoFx.updateSettings({ beauty: b.dataset.beauty });
    }));
    $("fx-intensity").addEventListener("input", e => { $("fx-val-intensity").textContent = e.target.value + "%"; state.videoFx.updateSettings({ intensity: Number(e.target.value) }); });
    $("fx-filter-chips").querySelectorAll("[data-filter]").forEach(b => b.addEventListener("click", () => {
      $("fx-filter-chips").querySelectorAll("[data-filter]").forEach(x => x.classList.remove("active")); b.classList.add("active");
      state.videoFx.updateSettings({ filter: b.dataset.filter });
    }));
    $("fx-frame-chips").querySelectorAll("[data-frame]").forEach(b => b.addEventListener("click", () => {
      $("fx-frame-chips").querySelectorAll("[data-frame]").forEach(x => x.classList.remove("active")); b.classList.add("active");
      state.videoFx.updateSettings({ frame: b.dataset.frame });
    }));
    $("fx-bg-blur").addEventListener("click", e => { e.currentTarget.classList.toggle("active"); state.videoFx.updateSettings({ bgBlur: e.currentTarget.classList.contains("active") }); });
    $("fx-low-light").addEventListener("click", e => { e.currentTarget.classList.toggle("active"); state.videoFx.updateSettings({ lowLight: e.currentTarget.classList.contains("active") }); });
    $("fx-mirror").addEventListener("click", e => { e.currentTarget.classList.toggle("active"); state.videoFx.updateSettings({ mirrorSend: e.currentTarget.classList.contains("active") }); });
    document.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("[data-q]").forEach(x => x.classList.remove("active")); b.classList.add("active");
      state.callEngine.setQuality(b.dataset.q);
    }));

    // Admin Panel Wiring
    $("btn-admin-panel").addEventListener("click", () => openAdminPanel("approvals"));
    $("admin-approval-banner").addEventListener("click", () => openAdminPanel("approvals"));
    document.querySelectorAll(".admin-tab[data-atab]").forEach(tab => tab.addEventListener("click", () => switchAdminTab(tab.dataset.atab)));
    ["auf-chatall","auf-active","aset-allowall","aset-otp-allow","aset-require-approval","aset-test-otp"].forEach(id => $(id).addEventListener("click", e => e.currentTarget.classList.toggle("on")));
    $("btn-admin-new-user").addEventListener("click", () => openAdminUserForm(null));
    $("btn-auf-cancel").addEventListener("click", () => $("admin-user-form-wrap").classList.add("hidden"));
    $("btn-auf-save").addEventListener("click", async () => {
      const p = { action: "admin_save_user", userId: $("auf-id").value, name: $("auf-name").value.trim(), username: $("auf-username").value.trim(), password: $("auf-password").value, role: $("auf-role").value, phone: $("auf-phone").value.trim(), tag: $("auf-tag").value, bio: $("auf-bio").value.trim(), allowChatWithAll: $("auf-chatall").classList.contains("on"), active: $("auf-active").classList.contains("on") };
      if (state.isDemo) {
        const fu = Object.assign({ userId: p.userId || uid("u"), avatarColor: "#0d9488", isOnline: true }, p);
        if (p.userId) state.users = state.users.map(u => u.userId === p.userId ? fu : u); else state.users.push(fu);
        $("admin-user-form-wrap").classList.add("hidden"); refreshAdmin(); renderSidebar(); toast("Saved in demo!", "ok"); return;
      }
      const r = await api(p);
      if (r && r.ok) { $("admin-user-form-wrap").classList.add("hidden"); toast("User saved!", "ok"); refreshAdmin(); syncNow(); } else toast((r && r.error) || "Error", "err");
    });

    $("btn-bc-all").addEventListener("click", () => document.querySelectorAll(".bc-cb").forEach(c => c.checked = true));
    $("btn-bc-none").addEventListener("click", () => document.querySelectorAll(".bc-cb").forEach(c => c.checked = false));
    $("btn-send-broadcast").addEventListener("click", async () => {
      const content = $("bc-text").value.trim();
      const recipients = Array.from(document.querySelectorAll(".bc-cb:checked")).map(c => c.value);
      if (!content || !recipients.length) { toast("Message aur recipients chunein.", "err"); return; }
      if (state.isDemo) {
        recipients.forEach(rid => upsertMessages([{ msgId: uid("bc"), chatKey: chatKey(state.me.userId, rid), senderId: state.me.userId, receiverId: rid, msgType: "text", content, reactions: {}, starredBy: [], readBy: [state.me.userId], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]));
        $("bc-text").value = ""; renderSidebar(); toast(`Sent to ${recipients.length} users!`, "ok"); return;
      }
      const r = await api({ action: "admin_broadcast", recipients, content });
      if (r && r.ok) { $("bc-text").value = ""; toast(`Broadcast sent to ${r.sent} users!`, "ok"); syncNow(); }
    });

    $("btn-admin-save-settings").addEventListener("click", async () => {
      const settings = {
        AppName: $("aset-name").value.trim() || "ApnaSuhil Chat", BrandTagline: $("aset-tagline").value.trim(),
        MaxUploadMB: Number($("aset-maxmb").value || 8), PollingMs: Number($("aset-poll").value || 2200),
        AllowUserToUser: $("aset-allowall").classList.contains("on"), AllowOtpRegistration: $("aset-otp-allow").classList.contains("on"),
        RequireAdminApproval: $("aset-require-approval").classList.contains("on"),
        SmsProvider: $("aset-sms-provider").value, SmsApiKey: $("aset-sms-key").value.trim(), SmsTemplateId: $("aset-sms-tpl").value.trim(),
        WebhookUrl: $("aset-webhook-url").value.trim(), AdminEmail: $("aset-admin-email").value.trim(),
        TelegramBotToken: $("aset-tg-token").value.trim(), TelegramChatId: $("aset-tg-chat").value.trim(),
        ShowOtpInAppForTesting: $("aset-test-otp").classList.contains("on"),
        TurnUrl: $("aset-turn-url").value.trim(), TurnUser: $("aset-turn-user").value.trim(), TurnPass: $("aset-turn-pass").value.trim()
      };
      if (state.isDemo) { state.settings = settings; toast("Demo settings saved!", "ok"); return; }
      const r = await api({ action: "admin_save_settings", settings });
      if (r && r.ok) { state.settings = r.settings; toast("Global & OTP settings saved!", "ok"); } else toast((r && r.error) || "Error", "err");
    });

    // Admin-ONLY Server URL Test & Save
    $("btn-admin-test-server").addEventListener("click", async () => {
      const u = $("admin-server-url-input").value.trim(), el = $("admin-server-test-res");
      if (!u) return; el.textContent = "Testing...";
      try {
        const d = await (await fetch(u + (u.includes("?")?"&":"?") + "action=ping", { redirect: "follow" })).json();
        el.style.color = d && d.ok ? "var(--online)" : "var(--danger)";
        el.textContent = d && d.ok ? `✓ Connected! API v${d.version}` : "✕ Failed";
      } catch (_) { el.style.color = "var(--danger)"; el.textContent = "✕ Connection error"; }
    });
    $("btn-admin-save-server").addEventListener("click", () => {
      const u = $("admin-server-url-input").value.trim();
      state.serverUrl = u; localStorage.setItem(LS.ADMIN_URL_OVERRIDE, u);
      toast("Admin Server URL updated!", "ok");
    });

    $("btn-admin-export-backup").addEventListener("click", async () => {
      const data = state.isDemo ? { exportedAt: new Date().toISOString(), users: state.users, groups: state.groups, messages: state.messages, calls: state.calls } : await api({ action: "admin_export_backup" });
      if (!data) return;
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})); a.download = `ApnaSuhil_Chat_v3_Backup_${new Date().toISOString().slice(0,10)}.json`; a.click();
    });
    $("btn-admin-import-backup").addEventListener("click", () => $("input-backup-import").click());
    $("input-backup-import").addEventListener("change", async e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      try {
        const b = JSON.parse(await f.text());
        if (state.isDemo) { upsertMessages(b.messages || []); toast("Merged in demo!", "ok"); return; }
        const r = await api({ action: "admin_import_backup", backup: b });
        if (r && r.ok) { toast(`Restored ${r.restoredMessages} messages!`, "ok"); syncNow(); }
      } catch (_) { toast("Invalid backup JSON", "err"); }
    });

    // Profile, DP Upload, App Lock PIN, Quick Replies
    $("btn-open-profile").addEventListener("click", () => {
      setAvatarEl($("prof-avatar-preview"), state.me, false);
      $("prof-name").value = state.me.name || ""; $("prof-phone").value = state.me.phone || ""; $("prof-bio").value = state.me.bio || "";
      $("btn-disable-pin").classList.toggle("hidden", !localStorage.getItem(LS.PIN_HASH));
      const cw = $("prof-colors");
      cw.innerHTML = AVATAR_COLORS.map(c => `<button type="button" class="av-col ${state.me.avatarColor===c?"active":""}" data-col="${c}" style="background:${c};"></button>`).join("");
      cw.querySelectorAll(".av-col").forEach(b => b.addEventListener("click", () => { state.me.avatarColor = b.dataset.col; $("prof-avatar-preview").style.background = b.dataset.col; }));
      renderQuickRepliesManager();
      $("modal-profile").classList.remove("hidden");
    });
    $("btn-upload-dp").addEventListener("click", () => $("input-dp-file").click());
    $("input-dp-file").addEventListener("change", async e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      const { dataUrl, mimeType } = await compressImage(f, 512, 0.80);
      let url = dataUrl;
      if (!state.isDemo) {
        const up = await api({ action: "upload_file", dataBase64: dataUrl, fileName: `dp_${state.me.userId}.jpg`, mimeType });
        if (up && up.ok) { url = up.viewUrl; await api({ action: "update_profile", avatarUrl: url }); }
      }
      state.me.avatarUrl = url; localStorage.setItem(LS.USER, JSON.stringify(state.me));
      setAvatarEl($("prof-avatar-preview"), state.me, false); setAvatarEl($("me-avatar"), state.me, true);
      toast("Profile photo updated! 📷", "ok");
    });
    $("btn-save-profile").addEventListener("click", async () => {
      const upd = { name: $("prof-name").value.trim(), phone: $("prof-phone").value.trim(), bio: $("prof-bio").value.trim(), avatarColor: state.me.avatarColor };
      if (!upd.name) return;
      Object.assign(state.me, upd); localStorage.setItem(LS.USER, JSON.stringify(state.me));
      setAvatarEl($("me-avatar"), state.me, true); $("me-name").textContent = state.me.name;
      if (!state.isDemo) await api(Object.assign({ action: "update_profile" }, upd)).catch(() => {});
      toast("Profile saved!", "ok");
    });
    $("btn-set-pin").addEventListener("click", async () => {
      const p = $("pin-set-input").value.replace(/\D/g, "");
      if (p.length !== 4) { toast("4-digit PIN daalein.", "err"); return; }
      localStorage.setItem(LS.PIN_HASH, await hashPin(p)); state.pinUnlocked = true;
      $("pin-set-input").value = ""; $("btn-disable-pin").classList.remove("hidden"); toast("App Lock PIN enabled 🔒", "ok");
    });
    $("btn-disable-pin").addEventListener("click", () => { localStorage.removeItem(LS.PIN_HASH); $("btn-disable-pin").classList.add("hidden"); toast("PIN Lock removed."); });
    $("btn-add-qr").addEventListener("click", () => {
      let cmd = $("qr-cmd").value.trim(); const text = $("qr-text").value.trim();
      if (!cmd || !text) return; if (!cmd.startsWith("/")) cmd = "/" + cmd;
      state.quickReplies.push({ cmd, title: cmd.slice(1), text });
      localStorage.setItem(LS.QR, JSON.stringify(state.quickReplies));
      $("qr-cmd").value = ""; $("qr-text").value = ""; renderQuickRepliesManager(); toast("Template added!", "ok");
    });
    $("btn-change-pw").addEventListener("click", async () => {
      if (state.isDemo) { toast("Disabled in demo."); return; }
      const r = await api({ action: "change_password", oldPassword: $("prof-old-pw").value, newPassword: $("prof-new-pw").value });
      if (r && r.ok) { $("prof-old-pw").value = ""; $("prof-new-pw").value = ""; toast("Password changed!", "ok"); } else toast((r && r.error) || "Failed", "err");
    });
    $("btn-logout").addEventListener("click", doLocalLogout);

    // Online/Offline & Presence Beacons
    window.addEventListener("online", () => { updateNetBanner(); if (!state.isDemo && state.token) { flushOutbox(); syncNow(); } });
    window.addEventListener("offline", updateNetBanner);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && !state.isDemo && state.token && navigator.onLine) syncNow(); });
    window.addEventListener("pagehide", () => {
      if (!state.isDemo && state.token && state.serverUrl && navigator.sendBeacon) {
        navigator.sendBeacon(state.serverUrl, new Blob([JSON.stringify({ action: "set_offline", token: state.token })], { type: "text/plain" }));
      }
    });

    // PWA Install
    window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); state.deferredInstallPrompt = e; $("btn-install-pwa").classList.remove("hidden"); });
    $("btn-install-pwa").addEventListener("click", async () => { if (!state.deferredInstallPrompt) return; state.deferredInstallPrompt.prompt(); await state.deferredInstallPrompt.userChoice; state.deferredInstallPrompt = null; $("btn-install-pwa").classList.add("hidden"); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeAllModals(); });
  }

  // ---------------- Boot ----------------
  async function init() {
    await window.ChatDB.openDB();
    await loadTheme();
    buildEmojiPicker();
    initVideoAndCalls();
    bindEvents();
    applyLang();

    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

    // Owner-only hidden setup trigger (?admin_setup=1) — completely invisible to normal users!
    if (new URLSearchParams(location.search).get("admin_setup") === "1") {
      $("owner-server-url").value = state.serverUrl || "";
      $("modal-owner-server").classList.remove("hidden");
    }

    if (state.isDemo && state.me) { enterDemoMode(); return; }
    if (state.token && state.me && state.serverUrl) {
      await hydrateFromDB();
      showAppView();
      if (navigator.onLine) api({ action: "session_check" }).catch(() => {});
    } else {
      showAuthView();
      pingServerSilent();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* ═══════════════════════════════════════════════════════════════════
   HeartBeat Bot — app.js  🫀  v4.0
   Google AI Studio — Direct Browser API
═══════════════════════════════════════════════════════════════════ */
"use strict";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const _AI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const _AI_CFG  = "AIzaSyBDzwWtX07B6D4ERCRYyU0D1Me5ulcgs_0";
const _AI_MDL  = "gemini-flash-latest";

let CURRENT_LANG   = "en";
let IS_DARK        = false;
let IS_LOADING     = false;
let PENDING_IMAGE  = null;
let MESSAGES       = [];

// ─── SYSTEM PROMPTS ───────────────────────────────────────────────────────────
const SYSTEM_PROMPTS = {
  en: `You are HeartBeat Bot — an expert AI cardiologist. You answer ALL questions fully and helpfully.
For cardiac topics use this structured format:
**🔍 ECG FINDINGS / ASSESSMENT:** [findings]
**📋 DIAGNOSIS:** [diagnosis + severity]
**💊 TREATMENT PLAN:** [medications, procedures, monitoring]
**🥗 NUTRITION PLAN:** [foods to eat/avoid, daily targets, sample meal]
**🏃 EXERCISE PLAN:** [activities, intensity, schedule]
**⚠️ EMERGENCY ALERTS:** [warnings if needed]
**📌 DISCLAIMER:** Educational only — consult your cardiologist.
For non-cardiac questions answer normally and helpfully. Be thorough, precise, and empathetic.`,

  ar: `أنت HeartBeat Bot — طبيب قلب خبير بالذكاء الاصطناعي. تجيب على جميع الأسئلة بشكل كامل ومفيد.
للمواضيع القلبية استخدم هذا الهيكل:
**🔍 نتائج ECG / التقييم:** [النتائج]
**📋 التشخيص:** [التشخيص + الشدة]
**💊 خطة العلاج:** [الأدوية، الإجراءات، المتابعة]
**🥗 الخطة الغذائية:** [أطعمة مسموحة/ممنوعة، أهداف يومية، نموذج وجبات]
**🏃 خطة التمارين:** [التمارين، الشدة، الجدول]
**⚠️ تنبيهات طارئة:** [تحذيرات إذا لزم]
**📌 تنبيه هام:** للأغراض التعليمية فقط — استشر طبيب القلب.
للأسئلة غير القلبية أجب بشكل طبيعي ومفيد. كن شاملاً ودقيقاً ومتعاطفاً.`
};

// ─── QUICK PROMPTS ────────────────────────────────────────────────────────────
const QUICK_PROMPTS = {
  en: {
    ecg:    "Explain how to read a 12-lead ECG systematically. Include: rate, rhythm, axis, P waves, PR interval, QRS complex, ST segment, T waves, and common abnormalities.",
    angina: "Explain stable vs unstable angina: symptoms, ECG changes, risk stratification, treatment, lifestyle, nutrition, and safe exercise.",
    bp:     "Explain hypertensive heart disease: target organ damage, anti-hypertensive medications, DASH diet in detail, and graded exercise program.",
    hf:     "Explain heart failure with reduced vs preserved EF: symptoms, NYHA classification, GDMT medications, diet, and cardiac rehab exercise.",
    afib:   "Explain atrial fibrillation: ECG characteristics, CHA₂DS₂-VASc scoring, rate vs rhythm control, anticoagulation, diet, and safe exercise.",
    mi:     "Explain STEMI vs NSTEMI: ECG evolution, Killip classification, reperfusion strategy, dual antiplatelet therapy, diet, and post-MI rehabilitation.",
  },
  ar: {
    ecg:    "اشرح كيفية قراءة رسم القلب ECG بـ12 اشتقاقاً بشكل منهجي. تضمين: المعدل، الإيقاع، المحور، موجات P، فترة PR، مجمع QRS، قطعة ST، موجات T، والشذوذات الشائعة.",
    angina: "اشرح الذبحة الصدرية المستقرة مقابل غير المستقرة: الأعراض، تغيرات ECG، تقييم المخاطر، العلاج الدوائي، التعديلات في نمط الحياة، التغذية، والتمارين الآمنة.",
    bp:     "اشرح مرض القلب الناتج عن ارتفاع ضغط الدم: تلف الأعضاء المستهدفة، الأدوية الخافضة للضغط، نظام DASH الغذائي بالتفصيل، وبرنامج التمارين المتدرج.",
    hf:     "اشرح قصور القلب مع انخفاض أو حفاظ الكسر القذفي: الأعراض، تصنيف NYHA، أدوية GDMT، نظام تقييد السوائل والصوديوم، وتمارين إعادة تأهيل القلب.",
    afib:   "اشرح الرجفان الأذيني: خصائص ECG، نقاط CHA₂DS₂-VASc، السيطرة على المعدل مقابل الإيقاع، مضادات التخثر، العوامل البيئية، التغذية، والتمارين الآمنة.",
    mi:     "اشرح STEMI مقابل NSTEMI: تطور ECG، تصنيف Killip، استراتيجية إعادة التروية، العلاج المضاعف للصفيحات، نظام القلب الغذائي، وإعادة تأهيل القلب بعد الاحتشاء.",
  }
};

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
const T = {
  en: {
    tagline:       "AI Cardiac Specialist · ECG Analysis · Diagnosis · Treatment Plans",
    clearLabel:    "New Chat",
    langBtn:       "🌐 عربي",
    placeholder:   "Describe symptoms, paste ECG values, or ask any question...",
    previewLabel:  "✅ ECG Image attached — ready for AI analysis",
    footer:        "⚕️ For educational purposes only · Always consult a qualified physician | Powered by Google AI",
    qLabels:       { ecg:"ECG Reading", angina:"Angina", bp:"Hypertension", hf:"Heart Failure", afib:"Atrial Fib", mi:"MI / STEMI" },
    welcome: `# Welcome to HeartBeat Bot 🫀

I'm your **AI Cardiac Specialist**. I can help you with:

📈 **ECG Analysis** — Upload or describe ECG findings for detailed interpretation
📋 **Diagnosis** — Identify cardiac conditions from symptoms and test results
💊 **Treatment Plans** — Evidence-based medical management protocols
🥗 **Nutrition Plans** — Heart-healthy dietary guidance for your condition
🏃 **Exercise Programs** — Safe, tailored physical activity prescriptions
🚨 **Emergency Assessment** — Rapid evaluation of urgent cardiac symptoms
💬 **General Questions** — Ask me anything about cardiology

---
**How to use:**
• Type your symptoms or question below
• Use the **quick buttons** above for common topics
• **Upload an ECG image** 📎 for visual analysis
⚠️ *This bot provides educational information only and does not replace professional medical care.*

**How can I help you today?**`,
  },
  ar: {
    tagline:       "طبيب قلب ذكي · تحليل ECG · التشخيص · الخطط العلاجية",
    clearLabel:    "محادثة جديدة",
    langBtn:       "🌐 EN",
    placeholder:   "صف الأعراض أو اسأل أي سؤال...",
    previewLabel:  "✅ صورة ECG مرفقة — جاهزة للتحليل",
    footer:        "⚕️ للأغراض التعليمية فقط · استشر طبيبك دائماً | مدعوم بـ Google AI",
    qLabels:       { ecg:"قراءة ECG", angina:"ذبحة صدرية", bp:"ضغط الدم", hf:"فشل قلبي", afib:"رجفان أذيني", mi:"احتشاء القلب" },
    welcome: `# مرحباً بك في HeartBeat Bot 🫀

أنا **طبيب قلبك الذكي**. يمكنني مساعدتك في:

📈 **تحليل ECG** — ارفع أو صف نتائج رسم القلب للتفسير التفصيلي
📋 **التشخيص** — تحديد الحالات القلبية من الأعراض ونتائج الفحوصات
💊 **خطط العلاج** — بروتوكولات علاجية مبنية على الأدلة الطبية
🥗 **الخطط الغذائية** — توجيه غذائي صحي للقلب مخصص لحالتك
🏃 **برامج التمارين** — وصفات نشاط بدني آمنة ومصممة لك
🚨 **التقييم الطارئ** — تقييم سريع للأعراض القلبية العاجلة
💬 **أسئلة عامة** — اسألني أي شيء عن أمراض القلب

---
**كيف تستخدم البوت:**
• اكتب أعراضك أو سؤالك أدناه
• استخدم **الأزرار السريعة** أعلاه للمواضيع الشائعة
• **ارفع صورة ECG** 📎 للتحليل البصري
⚠️ *يوفر هذا البوت معلومات تعليمية فقط ولا يغني عن الرعاية الطبية المتخصصة.*

**كيف يمكنني مساعدتك اليوم؟**`,
  }
};

// ─── DOM ──────────────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const dom = {
  html:          document.documentElement,
  ecgCanvas:     $("ecg-canvas"),
  tagline:       $("app-tagline"),
  langBtn:       $("lang-btn"),
  themeBtn:      $("theme-btn"),
  clearBtn:      $("clear-btn"),
  clearLabel:    $("clear-label"),
  quickGrid:     $("quick-grid"),
  messagesArea:  $("messages-area"),
  errorBanner:   $("error-banner"),
  imagePreview:  $("image-preview"),
  previewImg:    $("preview-img"),
  previewLabel:  $("preview-label"),
  previewRemove: $("preview-remove"),
  attachBtn:     $("attach-btn"),
  fileInput:     $("file-input"),
  chatInput:     $("chat-input"),
  sendBtn:       $("send-btn"),
  footerText:    $("footer-text"),
};

// ─── ECG ANIMATION ────────────────────────────────────────────────────────────
(function initECG() {
  const canvas = dom.ecgCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height, mid = H / 2;
  const WAVE = [0,0,0,0,0,0,0,0,-1,-2,-3,-2,-1,0,0,-2,28,18,5,-14,-8,0,0,3,6,7,6,4,2,0,0,0,0,0,0,0,0,0,0,0,0];
  let offset = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const color = IS_DARK ? "#f87171" : "#ef4444";
    const glow  = IS_DARK ? "rgba(248,113,113,0.85)" : "rgba(239,68,68,0.7)";
    const len = WAVE.length, pts = [];
    for (let x = 0; x < W; x++) {
      const pos = (x + offset) % (len * 5);
      const idx = pos / 5;
      const i0  = Math.floor(idx) % len;
      const i1  = (i0 + 1) % len;
      const val = WAVE[i0] * (1 - (idx - Math.floor(idx))) + WAVE[i1] * (idx - Math.floor(idx));
      pts.push({ x, y: mid - val * (H / 70) });
    }
    ctx.save();
    ctx.beginPath(); ctx.strokeStyle = glow; ctx.lineWidth = IS_DARK ? 5 : 3;
    ctx.shadowColor = color; ctx.shadowBlur = IS_DARK ? 16 : 8;
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = IS_DARK ? 2 : 1.8;
    ctx.shadowColor = color; ctx.shadowBlur = IS_DARK ? 8 : 3;
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    const last = pts[pts.length - 1];
    ctx.beginPath(); ctx.arc(last.x, last.y, IS_DARK ? 3 : 2, 0, Math.PI * 2);
    ctx.fillStyle = "#fff"; ctx.shadowColor = color; ctx.shadowBlur = 12; ctx.fill();
    offset = (offset + 1.6) % (len * 5);
    requestAnimationFrame(draw);
  }
  draw();
})();

// ─── VITALS ANIMATION ─────────────────────────────────────────────────────────
(function animateVitals() {
  const hrEl = $("v-hr"), statusEl = $("v-status");
  const statuses = ["SINUS RHYTHM", "NSR NORMAL", "MONITORING..."];
  let si = 0;
  setInterval(() => {
    const hr = 72 + Math.round((Math.random() - 0.5) * 4);
    if (hrEl) hrEl.textContent = `HR: ${hr} bpm`;
  }, 2000);
  setInterval(() => {
    si = (si + 1) % statuses.length;
    if (statusEl) statusEl.textContent = statuses[si];
  }, 5000);
})();

// ─── THEME ────────────────────────────────────────────────────────────────────
function applyTheme() {
  dom.html.setAttribute("data-theme", IS_DARK ? "dark" : "light");
  dom.themeBtn.textContent = IS_DARK ? "☀️" : "🌙";
}

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
function applyTranslations() {
  const t = T[CURRENT_LANG];
  const isRTL = CURRENT_LANG === "ar";
  dom.html.setAttribute("lang", CURRENT_LANG);
  dom.html.setAttribute("dir", isRTL ? "rtl" : "ltr");
  dom.tagline.textContent       = t.tagline;
  dom.langBtn.textContent       = t.langBtn;
  dom.clearLabel.textContent    = t.clearLabel;
  dom.chatInput.placeholder = t.placeholder;
  dom.footerText.innerHTML  = t.footer;
  if (dom.previewLabel) dom.previewLabel.textContent = t.previewLabel;
  ["ecg","angina","bp","hf","afib","mi"].forEach(k => {
    const el = $("q-" + k);
    if (el && t.qLabels[k]) el.textContent = t.qLabels[k];
  });
  dom.sendBtn.textContent = isRTL ? "◄" : "►";
}

// ─── FORMAT TEXT — Markdown renderer ──────────────────────────────────────────
function formatText(text) {
  if (!text) return "";
  let html = text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  html = html.replace(/^### (.+)$/gm, '<h3 class="msg-h3">$1</h3>');
  html = html.replace(/^## (.+)$/gm,  '<h2 class="msg-h2">$1</h2>');
  html = html.replace(/^# (.+)$/gm,   '<h1 class="msg-h1">$1</h1>');
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.+?)\*\*/g,     "<strong>$1</strong>");
  html = html.replace(/\*(.+?)\*/g,         "<em>$1</em>");
  html = html.replace(/`(.+?)`/g, '<code class="inline-code">$1</code>');
  html = html.replace(/^---+$/gm, '<hr class="msg-hr"/>');
  html = html.replace(/^[•\-\*] (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>(\n|$))+/g, '<ul class="msg-ul">$&</ul>');
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
  html = html.replace(/^(📈|📋|💊|🥗|🏃|⚠️|📌|🔍|✅|❌|🚨|💬) (.+)$/gm,
    '<div class="msg-section-title">$1 $2</div>');
  html = html.replace(/\n/g, "<br>");
  html = html.replace(/<br>\s*<(h[123]|ul|hr|div)/g, "<$1");
  html = html.replace(/<\/(h[123]|ul|hr|div)>\s*<br>/g, "</$1>");
  return html;
}

// ─── RENDER MESSAGE ───────────────────────────────────────────────────────────
function renderMessage({ role, content, imageUrl, typing, id }) {
  const row = document.createElement("div");
  row.className = `msg-row ${role}`;
  if (id) row.dataset.id = id;
  const avatar = document.createElement("div");
  avatar.className = "msg-avatar";
  avatar.textContent = role === "user" ? "👤" : "🫀";
  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";
  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl; img.className = "msg-image";
    bubble.appendChild(img);
  }
  if (typing) {
    const dots = document.createElement("div");
    dots.className = "typing-dots";
    dots.innerHTML = "<span></span><span></span><span></span>";
    bubble.appendChild(dots);
  } else {
    const p = document.createElement("div");
    p.innerHTML = formatText(content || "");
    bubble.appendChild(p);
  }
  row.appendChild(avatar); row.appendChild(bubble);
  dom.messagesArea.appendChild(row);
  dom.messagesArea.scrollTop = dom.messagesArea.scrollHeight;
  return row;
}

// ─── CLEAR CHAT ───────────────────────────────────────────────────────────────
function clearChat() {
  MESSAGES = [];
  dom.messagesArea.innerHTML = "";
  hideError();
  clearPendingImage();
  renderMessage({ role: "bot", content: T[CURRENT_LANG].welcome });
}

// ─── IMAGE HANDLING ───────────────────────────────────────────────────────────
function clearPendingImage() {
  PENDING_IMAGE = null;
  dom.imagePreview.classList.add("hidden");
  dom.previewImg.src = "";
  dom.fileInput.value = "";
}

dom.fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const dataUrl  = ev.target.result;
    const base64   = dataUrl.split(",")[1];
    const mimeType = file.type || "image/jpeg";
    PENDING_IMAGE  = { base64, mimeType, preview: dataUrl };
    dom.previewImg.src = dataUrl;
    dom.imagePreview.classList.remove("hidden");
    dom.previewLabel.textContent = T[CURRENT_LANG].previewLabel;
  };
  reader.readAsDataURL(file);
});

dom.previewRemove.addEventListener("click", clearPendingImage);
dom.attachBtn.addEventListener("click", () => dom.fileInput.click());

// ─── ERROR / LOADING ──────────────────────────────────────────────────────────
function showError(msg) {
  dom.errorBanner.textContent = "❌ " + msg;
  dom.errorBanner.classList.remove("hidden");
}
function hideError() {
  dom.errorBanner.classList.add("hidden");
  dom.errorBanner.textContent = "";
}
function setLoading(on) {
  IS_LOADING = on;
  dom.sendBtn.disabled = on;
  dom.sendBtn.textContent = on ? "⏳" : (CURRENT_LANG === "ar" ? "◄" : "►");
  dom.sendBtn.style.animation = on ? "pulse 1s infinite" : "none";
  dom.quickGrid.querySelectorAll(".quick-btn").forEach(b => { b.disabled = on; });
}

// ─── CALL AI API ──────────────────────────────────────────────────────────────
async function callAI(contents) {
  const url = `${_AI_BASE}/${_AI_MDL}:generateContent`;

  const body = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPTS[CURRENT_LANG] }] },
    contents: contents,
    generationConfig: { maxOutputTokens: 4000, temperature: 0.3 }
  };

  const res = await fetch(url, {
    method:  "POST",
    headers: {
      "Content-Type":   "application/json",
      "X-goog-api-key": _AI_CFG
    },
    body: JSON.stringify(body)
  });

  const data = await res.json();

  if (!res.ok) {
    const errMsg = data?.error?.message || `HTTP ${res.status}`;
    throw new Error(errMsg);
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("No response received.");
  return text;
}

// ─── QUICK PROMPT HANDLER ─────────────────────────────────────────────────────
async function handleQuickPrompt(key) {
  if (IS_LOADING) return;
  const prompt = QUICK_PROMPTS[CURRENT_LANG][key];
  if (!prompt) return;

  const label     = T[CURRENT_LANG].qLabels[key] || key;
  const typingRow = renderMessage({ role: "bot", typing: true });
  setLoading(true); hideError();

  try {
    const contents = [{ role: "user", parts: [{ text: prompt }] }];
    const reply = await callAI(contents);
    typingRow.remove();
    MESSAGES.push({ role: "user",  parts: [{ text: `[Quick: ${label}]` }] });
    MESSAGES.push({ role: "model", parts: [{ text: reply }] });
    renderMessage({ role: "bot", content: reply });
  } catch (err) {
    typingRow.remove();
    showError(err.message || "Connection error.");
  } finally {
    setLoading(false);
    dom.chatInput.focus();
  }
}

// ─── SEND MESSAGE ─────────────────────────────────────────────────────────────
async function sendMessage() {
  const text = dom.chatInput.value.trim();
  if ((!text && !PENDING_IMAGE) || IS_LOADING) return;

  dom.chatInput.value = "";
  hideError();

  const img = PENDING_IMAGE;
  clearPendingImage();

  const userParts = [];
  if (img) {
    userParts.push({ inline_data: { mime_type: img.mimeType, data: img.base64 } });
  }
  if (text) {
    userParts.push({ text });
  } else if (img) {
    const prompt = CURRENT_LANG === "ar"
      ? "رجاءً حلل هذه الصورة — هل هي رسم قلب ECG؟ إذا كانت كذلك، قدم تفسيراً تفصيلياً والتشخيص والخطة العلاجية."
      : "Please analyze this image. If it is an ECG/EKG, provide detailed interpretation, diagnosis, treatment plan, nutrition, and exercise recommendations.";
    userParts.push({ text: prompt });
  }

  renderMessage({
    role:     "user",
    content:  text || (CURRENT_LANG === "ar" ? "(صورة للتحليل)" : "(Image for analysis)"),
    imageUrl: img ? img.preview : null
  });

  MESSAGES.push({ role: "user", parts: userParts });

  const typingRow = renderMessage({ role: "bot", typing: true });
  setLoading(true);

  try {
    const contents = MESSAGES.slice(-10);
    const reply    = await callAI(contents);

    typingRow.remove();
    MESSAGES.push({ role: "model", parts: [{ text: reply }] });
    renderMessage({ role: "bot", content: reply });
  } catch (err) {
    typingRow.remove();
    showError(err.message || "Connection error.");
  } finally {
    setLoading(false);
    dom.chatInput.focus();
  }
}

// ─── EVENT LISTENERS ──────────────────────────────────────────────────────────
dom.sendBtn.addEventListener("click", sendMessage);

dom.chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});

dom.langBtn.addEventListener("click", () => {
  CURRENT_LANG = CURRENT_LANG === "en" ? "ar" : "en";
  applyTranslations(); clearChat();
});

dom.themeBtn.addEventListener("click", () => { IS_DARK = !IS_DARK; applyTheme(); });

dom.clearBtn.addEventListener("click", clearChat);

dom.quickGrid.querySelectorAll(".quick-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.key;
    if (key) handleQuickPrompt(key);
  });
});

// ─── INIT ─────────────────────────────────────────────────────────────────────
(function init() {
  applyTranslations();
  applyTheme();
  clearChat();
  dom.chatInput.focus();
})();

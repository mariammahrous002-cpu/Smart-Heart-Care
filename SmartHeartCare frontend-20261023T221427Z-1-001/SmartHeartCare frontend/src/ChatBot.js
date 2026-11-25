 import { useState, useEffect, useRef, useCallback } from "react";
 import { apiFetch } from "./api";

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
    ecg:    "اشرح كيفية قراءة رسم القلب ECG بـ12 اشتقاقاً بشكل منهجي.",
    angina: "اشرح الذبحة الصدرية المستقرة مقابل غير المستقرة: الأعراض، تغيرات ECG، تقييم المخاطر، العلاج الدوائي، التغذية، والتمارين الآمنة.",
    bp:     "اشرح مرض القلب الناتج عن ارتفاع ضغط الدم: تلف الأعضاء المستهدفة، الأدوية، نظام DASH الغذائي بالتفصيل.",
    hf:     "اشرح قصور القلب مع انخفاض أو حفاظ الكسر القذفي: الأعراض، تصنيف NYHA، أدوية GDMT.",
    afib:   "اشرح الرجفان الأذيني: خصائص ECG، نقاط CHA₂DS₂-VASc، السيطرة على المعدل مقابل الإيقاع.",
    mi:     "اشرح STEMI مقابل NSTEMI: تطور ECG، تصنيف Killip، استراتيجية إعادة التروية.",
  }
};

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
const T = {
  en: {
    tagline:      "AI Cardiac Specialist · ECG Analysis · Treatment Plans",
    clearLabel:   "New Chat",
    langBtn:      "🌐 عربي",
    placeholder:  "Describe symptoms, paste ECG values, or ask any question...",
    previewLabel: "✅ ECG Image attached — ready for AI analysis",
    footer:       "⚕️ For educational purposes only · Always consult a qualified physician | Powered by Google Gemini",
    qLabels:      { ecg:"ECG Reading", angina:"Angina", bp:"Hypertension", hf:"Heart Failure", afib:"Atrial Fib", mi:"MI / STEMI" },
    welcome: `# Welcome to HeartBeat Bot 🫀

I'm your **AI Cardiac Specialist**. I can help you with:

📈 **ECG Analysis** — Upload or describe ECG findings for detailed interpretation
📋 **Diagnosis** — Identify cardiac conditions from symptoms and test results
💊 **Treatment Plans** — Evidence-based medical management protocols
🥗 **Nutrition Plans** — Heart-healthy dietary guidance for your condition
🏃 **Exercise Programs** — Safe, tailored physical activity prescriptions
🚨 **Emergency Assessment** — Rapid evaluation of urgent cardiac symptoms

---
**How to use:**
• Type your symptoms or question below
• Use the **quick buttons** above for common topics
• **Upload an ECG image** 📎 for visual analysis

⚠️ *This bot provides educational information only and does not replace professional medical care.*

**How can I help you today?**`,
  },
  ar: {
    tagline:      "طبيب قلب ذكي · تحليل ECG · الخطط العلاجية",
    clearLabel:   "محادثة جديدة",
    langBtn:      "🌐 EN",
    placeholder:  "صف الأعراض أو اسأل أي سؤال...",
    previewLabel: "✅ صورة ECG مرفقة — جاهزة للتحليل",
    footer:       "⚕️ للأغراض التعليمية فقط · استشر طبيبك دائماً | مدعوم بـ Google Gemini",
    qLabels:      { ecg:"قراءة ECG", angina:"ذبحة صدرية", bp:"ضغط الدم", hf:"فشل قلبي", afib:"رجفان أذيني", mi:"احتشاء القلب" },
    welcome: `# مرحباً بك في HeartBeat Bot 🫀

أنا **طبيب قلبك الذكي**. يمكنني مساعدتك في:

📈 **تحليل ECG** — ارفع أو صف نتائج رسم القلب
📋 **التشخيص** — تحديد الحالات القلبية من الأعراض
💊 **خطط العلاج** — بروتوكولات علاجية مبنية على الأدلة
🥗 **الخطط الغذائية** — توجيه غذائي صحي للقلب
🏃 **برامج التمارين** — وصفات نشاط بدني آمنة
🚨 **التقييم الطارئ** — تقييم سريع للأعراض العاجلة

---
**كيف تستخدم البوت:**
• اكتب أعراضك أو سؤالك أدناه
• استخدم **الأزرار السريعة** للمواضيع الشائعة
• **ارفع صورة ECG** 📎 للتحليل البصري

⚠️ *يوفر هذا البوت معلومات تعليمية فقط ولا يغني عن الرعاية الطبية المتخصصة.*

**كيف يمكنني مساعدتك اليوم؟**`,
  }
};

// ─── ECG WAVE DATA ────────────────────────────────────────────────────────────
const ECG_WAVE = [0,0,0,0,0,0,0,0,-1,-2,-3,-2,-1,0,0,-2,28,18,5,-14,-8,0,0,3,6,7,6,4,2,0,0,0,0,0,0,0,0,0,0,0,0];

// ─── MARKDOWN PARSER ──────────────────────────────────────────────────────────
function parseMarkdown(text) {
  const lines = text.split("\n");
  const elements = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) { elements.push(<div key={key++} style={{height:"8px"}} />); continue; }
    if (line.startsWith("# ")) {
      elements.push(<h1 key={key++} className="msg-h1">{parseLine(line.slice(2))}</h1>);
    } else if (line.startsWith("## ")) {
      elements.push(<h2 key={key++} className="msg-h2">{parseLine(line.slice(3))}</h2>);
    } else if (line.startsWith("### ")) {
      elements.push(<h3 key={key++} className="msg-h3">{parseLine(line.slice(4))}</h3>);
    } else if (line.startsWith("---")) {
      elements.push(<hr key={key++} className="msg-hr" />);
    } else if (/^\*\*[🔍📋💊🥗🏃⚠️📌]/.test(line)) {
      const clean = line.replace(/\*\*/g, "");
      elements.push(<div key={key++} className="msg-section">{clean}</div>);
    } else if (line.startsWith("• ") || line.startsWith("- ")) {
      elements.push(<li key={key++} className="msg-li">{parseLine(line.slice(2))}</li>);
    } else {
      elements.push(<p key={key++} className="msg-p">{parseLine(line)}</p>);
    }
  }
  return elements;
}

function parseLine(text) {
  const parts = [];
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g;
  let last = 0, m, k = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[2]) parts.push(<strong key={k++}>{m[2]}</strong>);
    else if (m[3]) parts.push(<em key={k++}>{m[3]}</em>);
    else if (m[4]) parts.push(<code key={k++} className="inline-code">{m[4]}</code>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

// ─── ECG CANVAS ───────────────────────────────────────────────────────────────
function EcgCanvas({ isDark }) {
  const canvasRef = useRef(null);
  const offsetRef = useRef(0);
  const animRef   = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height, mid = H / 2;
    const len = ECG_WAVE.length;

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const color = isDark ? "#f87171" : "#ef4444";
      const pts = [];
      for (let x = 0; x < W; x++) {
        const pos = (x + offsetRef.current) % (len * 5);
        const idx = pos / 5;
        const i0  = Math.floor(idx) % len;
        const i1  = (i0 + 1) % len;
        const val = ECG_WAVE[i0] * (1 - (idx - Math.floor(idx))) + ECG_WAVE[i1] * (idx - Math.floor(idx));
        pts.push({ x, y: mid - val * (H / 70) });
      }
      ctx.save();
      ctx.beginPath(); ctx.strokeStyle = isDark ? "rgba(248,113,113,0.85)" : "rgba(239,68,68,0.7)";
      ctx.lineWidth = isDark ? 5 : 3;
      ctx.shadowColor = color; ctx.shadowBlur = isDark ? 16 : 8;
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = isDark ? 2 : 1.8;
      ctx.shadowColor = color; ctx.shadowBlur = isDark ? 8 : 3;
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();
      const last = pts[pts.length - 1];
      ctx.beginPath(); ctx.arc(last.x, last.y, isDark ? 3 : 2, 0, Math.PI * 2);
      ctx.fillStyle = "#fff"; ctx.shadowColor = color; ctx.shadowBlur = 12; ctx.fill();
      offsetRef.current = (offsetRef.current + 1.6) % (len * 5);
      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [isDark]);

  return <canvas ref={canvasRef} width={260} height={34} style={{ display:"block", margin:"4px 0 1px", filter:`drop-shadow(0 0 5px ${isDark?"rgba(248,113,113,0.95)":"rgba(239,68,68,0.9)"})` }} />;
}

// ─── VITALS BAR ───────────────────────────────────────────────────────────────
function VitalsBar({ lang }) {
  const [hr, setHr] = useState(72);
  const statuses = lang === "ar" ? ["إيقاع جيبي", "طبيعي", "مراقبة..."] : ["SINUS RHYTHM", "NSR NORMAL", "MONITORING..."];
  const [statusIdx, setStatusIdx] = useState(0);

  useEffect(() => {
    const t1 = setInterval(() => setHr(72 + Math.round((Math.random()-0.5)*4)), 2000);
    const t2 = setInterval(() => setStatusIdx(i => (i+1) % statuses.length), 5000);
    return () => { clearInterval(t1); clearInterval(t2); };
  }, [lang, statuses.length]);

  return (
    <div style={styles.vitalBar}>
      {[
        { label: `HR: ${hr} bpm`, color: "#ef4444" },
        { label: "BP: 120/80",    color: "#0ea5e9" },
        { label: "SpO2: 98%",     color: "#14b8a6" },
        { label: statuses[statusIdx], color: "#0ea5e9" },
        { label: lang==="ar" ? "الذكاء الاصطناعي نشط" : "AI ACTIVE", color: "#22c55e" },
      ].map((v, i) => (
        <div key={i} style={styles.vitalItem}>
          <div style={{...styles.vitalDot, background: v.color, boxShadow: `0 0 8px ${v.color}`}} />
          <span style={styles.vitalText}>{v.label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── MESSAGE BUBBLE ───────────────────────────────────────────────────────────
function MessageBubble({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{ display:"flex", flexDirection: isUser ? "row-reverse" : "row", gap:"12px", marginBottom:"18px", alignItems:"flex-start", animation:"fadeInUp 0.3s ease" }}>
      <div style={{ width:"42px", height:"42px", borderRadius:"12px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"20px", flexShrink:0, background: isUser ? "linear-gradient(135deg,rgba(14,165,233,0.18),rgba(20,184,166,0.08))" : "linear-gradient(135deg,rgba(14,165,233,0.24),rgba(20,184,166,0.08))", border: isUser ? "1px solid rgba(14,165,233,0.28)" : "1px solid rgba(14,165,233,0.45)", boxShadow: isUser ? "none" : "0 0 14px rgba(14,165,233,0.18)" }}>
        {isUser ? "👤" : "🫀"}
      </div>
      <div style={{ maxWidth:"78%", background: isUser ? "var(--user-bubble)" : "var(--bot-bubble)", border: isUser ? "1px solid var(--user-border)" : "1px solid var(--border-light)", borderRadius: isUser ? "18px 6px 18px 18px" : "6px 18px 18px 18px", padding:"16px 20px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)", animation:"fadeInUp 0.3s ease" }}>
        {msg.imageUrl && <img src={msg.imageUrl} alt="uploaded" style={{ maxWidth:"100%", maxHeight:"220px", borderRadius:"10px", display:"block", marginBottom:"10px", border:"1px solid var(--border)" }} />}
        {msg.typing
          ? <div style={{ display:"flex", gap:"7px", alignItems:"center", padding:"6px 4px" }}>
              {[0,0.18,0.36].map((d,i) => <span key={i} style={{ width:"9px", height:"9px", borderRadius:"50%", background: i===1?"#f97316":"#ef4444", display:"inline-block", boxShadow:`0 0 8px ${i===1?"#f97316":"#ef4444"}`, animation:`bounceDot 1s ${d}s infinite ease-in-out` }} />)}
            </div>
          : <div style={{ fontSize:"17px", lineHeight:"1.8", color:"var(--text)", fontFamily:"Nunito, sans-serif" }}>
              {parseMarkdown(msg.content || "")}
            </div>
        }
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function HeartBeatBot() {
  const [isDark,       setIsDark]       = useState(true);
  const [lang,         setLang]         = useState("en");
  const [messages,     setMessages]     = useState([]);
  const [apiHistory,   setApiHistory]   = useState([]);
  const [input,        setInput]        = useState("");
  const [isLoading,    setIsLoading]    = useState(false);
  const [error,        setError]        = useState("");
  const [pendingImage, setPendingImage] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef   = useRef(null);
  const textareaRef    = useRef(null);

  const t = T[lang];

  // ─── Global CSS injection ───────────────────────────────────────────────────
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Oxanium:wght@300;400;500;600;700;800&family=Space+Mono:wght@400;700&family=Nunito:wght@300;400;500;600;700&display=swap');
      @keyframes fadeInUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
      @keyframes bounceDot{0%,80%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-9px) scale(1.18)}}
      @keyframes dualPulse{0%,100%{transform:scale(1);box-shadow:0 0 28px rgba(14,165,233,0.3),inset 0 0 18px rgba(14,165,233,0.1)}12%{transform:scale(1.14);box-shadow:0 0 50px rgba(14,165,233,0.65),inset 0 0 22px rgba(20,184,166,0.2)}24%{transform:scale(1)}40%{transform:scale(1.08);box-shadow:0 0 38px rgba(20,184,166,0.45)}56%{transform:scale(1)}}
      @keyframes topScan{0%,100%{opacity:0.5}50%{opacity:1;filter:drop-shadow(0 0 8px #38bdf8)}}
      @keyframes pulseSend{0%,100%{opacity:1}50%{opacity:0.55}}
      .msg-h1{font-family:'Oxanium',sans-serif;font-size:24px;font-weight:800;color:#0284c7;margin:0 0 14px;padding-bottom:12px;border-bottom:1px solid rgba(14,165,233,0.14);letter-spacing:1px}
      .msg-h2{font-family:'Oxanium',sans-serif;font-size:19px;font-weight:700;margin:16px 0 8px;letter-spacing:0.5px}
      .msg-h3{font-size:14px;font-weight:700;margin:10px 0 6px;text-transform:uppercase;letter-spacing:1.5px;font-family:'Space Mono',monospace}
      .msg-hr{border:none;border-top:1px solid rgba(14,165,233,0.14);margin:14px 0}
      .msg-section{font-weight:800;font-size:15px;color:#0284c7;margin:16px 0 8px;font-family:'Oxanium',sans-serif;letter-spacing:1px;text-transform:uppercase;display:flex;align-items:center;gap:8px;padding:10px 16px;background:rgba(14,165,233,0.08);border-radius:10px;border-left:3px solid #14b8a6}
      .msg-p{margin:6px 0;line-height:1.8}
      .msg-li{position:relative;padding-left:20px;margin-bottom:8px;font-size:16px;line-height:1.8;list-style:none}
      .msg-li::before{content:'>';position:absolute;left:0;color:#14b8a6;font-size:13px;top:2px}
      .inline-code{font-family:'Space Mono',monospace;font-size:14px;background:rgba(14,165,233,0.08);border:1px solid rgba(14,165,233,0.18);border-radius:5px;padding:2px 7px;color:#0284c7}
      strong{color:#0284c7;font-weight:700}
      ::-webkit-scrollbar{width:3px}
      ::-webkit-scrollbar-track{background:transparent}
      ::-webkit-scrollbar-thumb{background:rgba(14,165,233,0.35);border-radius:99px}
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // ─── Theme CSS vars ─────────────────────────────────────────────────────────
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.style.setProperty("--bg",          "#050810");
      root.style.setProperty("--surface",     "#0c1020");
      root.style.setProperty("--surface-alt", "#090d1a");
      root.style.setProperty("--border",      "rgba(14,165,233,0.25)");
      root.style.setProperty("--border-light","rgba(14,165,233,0.12)");
      root.style.setProperty("--text",        "#eef2ff");
      root.style.setProperty("--text-muted",  "#8892a4");
      root.style.setProperty("--text-faint",  "#3d4a5c");
      root.style.setProperty("--red",         "#f87171");
      root.style.setProperty("--red-glow",    "rgba(248,113,113,0.28)");
      root.style.setProperty("--red-light",   "rgba(248,113,113,0.07)");
      root.style.setProperty("--user-bubble", "rgba(14,165,233,0.08)");
      root.style.setProperty("--user-border", "rgba(14,165,233,0.28)");
      root.style.setProperty("--bot-bubble",  "#0c1020");
    } else {
      root.style.setProperty("--bg",          "#f3f5fa");
      root.style.setProperty("--surface",     "#ffffff");
      root.style.setProperty("--surface-alt", "#f0f3f9");
      root.style.setProperty("--border",      "rgba(14,165,233,0.22)");
      root.style.setProperty("--border-light","rgba(14,165,233,0.1)");
      root.style.setProperty("--text",        "#0d1117");
      root.style.setProperty("--text-muted",  "#4b5563");
      root.style.setProperty("--text-faint",  "#9ca3af");
      root.style.setProperty("--red",         "#dc2626");
      root.style.setProperty("--red-glow",    "rgba(220,38,38,0.22)");
      root.style.setProperty("--red-light",   "rgba(220,38,38,0.05)");
      root.style.setProperty("--user-bubble", "#effaff");
      root.style.setProperty("--user-border", "rgba(14,165,233,0.24)");
      root.style.setProperty("--bot-bubble",  "#ffffff");
    }
  }, [isDark]);

  // ─── Welcome message ────────────────────────────────────────────────────────
  useEffect(() => {
    setMessages([{ role:"bot", content: t.welcome, id: Date.now() }]);
  }, [t.welcome]);

  // ─── Auto-scroll ────────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages]);

  // ─── CALL FLASK BACKEND (not Gemini directly) ────────────────────────────────
  const callAI = useCallback(async (contents) => {
    const data = await apiFetch("/api/AiChat", {
      method: "POST",
      skipAuth: true,
      body: {
        contents,
        system_instruction: SYSTEM_PROMPTS[lang],
        lang
      }
    });

    if (!data.reply) throw new Error("No reply from server.");
    return data.reply;
  }, [lang]);

  // ─── SEND MESSAGE ────────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (overrideText = null, overrideParts = null) => {
    const text = overrideText ?? input.trim();
    if ((!text && !pendingImage && !overrideParts) || isLoading) return;

    setInput("");
    setError("");
    const img = pendingImage;
    setPendingImage(null);

    const userParts = overrideParts ?? [];
    if (!overrideParts) {
      if (img) userParts.push({ inline_data: { mime_type: img.mimeType, data: img.base64 } });
      if (text) userParts.push({ text });
      else if (img) userParts.push({
        text: lang === "ar"
          ? "رجاءً حلل هذه الصورة — هل هي رسم قلب ECG؟ إذا كانت كذلك، قدم تفسيراً تفصيلياً والتشخيص والخطة العلاجية."
          : "Please analyze this image. If it is an ECG/EKG, provide detailed interpretation, diagnosis, treatment plan, nutrition, and exercise recommendations."
      });
    }

    const displayText = text || (lang === "ar" ? "(صورة للتحليل)" : "(Image for analysis)");
    const userMsg    = { role:"user", content: displayText, imageUrl: img?.preview, id: Date.now() };
    const typingMsg  = { role:"bot", typing: true, id: Date.now()+1 };

    setMessages(prev => [...prev, userMsg, typingMsg]);
    setIsLoading(true);

    const newHistory = [...apiHistory, { role:"user", parts: userParts }];

    try {
      const reply = await callAI(newHistory.slice(-10));
      const botMsg = { role:"bot", content: reply, id: Date.now()+2 };
      setMessages(prev => [...prev.filter(m => !m.typing), botMsg]);
      setApiHistory([...newHistory, { role:"model", parts:[{ text: reply }] }]);
    } catch (err) {
      setMessages(prev => prev.filter(m => !m.typing));
      setError(err.message || "Connection error — is the Python AI service running?");
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  }, [input, pendingImage, isLoading, lang, apiHistory, callAI]);

  // ─── QUICK PROMPT ────────────────────────────────────────────────────────────
  const handleQuickPrompt = useCallback(async (key) => {
    if (isLoading) return;
    const prompt = QUICK_PROMPTS[lang][key];
    const label  = t.qLabels[key] || key;
    setError("");
    setIsLoading(true);
    const typingMsg = { role:"bot", typing:true, id: Date.now() };
    setMessages(prev => [...prev, typingMsg]);
    try {
      const contents = [{ role:"user", parts:[{ text: prompt }] }];
      const reply = await callAI(contents);
      setMessages(prev => [...prev.filter(m => !m.typing), { role:"bot", content: reply, id: Date.now()+1 }]);
      setApiHistory(prev => [
        ...prev,
        { role:"user",  parts:[{ text:`[Quick: ${label}]` }] },
        { role:"model", parts:[{ text: reply }] }
      ]);
    } catch (err) {
      setMessages(prev => prev.filter(m => !m.typing));
      setError(err.message || "Connection error — is the Python AI service running?");
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, lang, t, callAI]);

  // ─── FILE HANDLER ────────────────────────────────────────────────────────────
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setPendingImage({ base64: dataUrl.split(",")[1], mimeType: file.type || "image/jpeg", preview: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const clearChat = () => {
    setMessages([{ role:"bot", content: t.welcome, id: Date.now() }]);
    setApiHistory([]);
    setError("");
    setPendingImage(null);
  };

  const toggleLang = () => {
    setLang(l => l === "en" ? "ar" : "en");
    setApiHistory([]);
    setError("");
    setPendingImage(null);
  };

  const dir = lang === "ar" ? "rtl" : "ltr";
  const accent = isDark ? "#38bdf8" : "#0284c7";
  const danger = isDark ? "#f87171" : "#dc2626";

  // ─── RENDER ──────────────────────────────────────────────────────────────────
  return (
    <div style={{ fontFamily:"Nunito, sans-serif", background: isDark?"#050810":"#f3f5fa", minHeight:"100vh", display:"flex", justifyContent:"center", padding:"20px 16px", color:"var(--text)", fontSize:"18px", direction: dir, backgroundImage: isDark ? "radial-gradient(ellipse at 15% 10%, rgba(14,165,233,0.14) 0%, transparent 45%), radial-gradient(ellipse at 85% 90%, rgba(20,184,166,0.08) 0%, transparent 45%)" : "radial-gradient(ellipse at 10% 0%, rgba(14,165,233,0.09) 0%, transparent 55%)" }}>
      <div style={{ width:"100%", maxWidth:"960px", display:"flex", flexDirection:"column", gap:"10px" }}>

        {/* ── HEADER ── */}
        <header style={{ background:"#07111f", border:"1px solid rgba(14,165,233,0.3)", borderRadius:"22px", display:"flex", alignItems:"stretch", justifyContent:"space-between", boxShadow:"0 12px 60px rgba(0,0,0,0.55), 0 0 100px rgba(14,165,233,0.08)", overflow:"hidden", position:"relative", flexWrap:"wrap" }}>
          <div style={{ position:"absolute", top:0, left:0, right:0, height:"2px", background:"linear-gradient(90deg,transparent 0%,rgba(14,165,233,0.45) 15%,#14b8a6 50%,rgba(14,165,233,0.45) 85%,transparent 100%)", animation:"topScan 4s ease-in-out infinite" }} />
          <div style={{ display:"flex", alignItems:"center", gap:"20px", padding:"20px 28px 20px 34px", flex:1 }}>
            <div style={{ width:"60px", height:"60px", borderRadius:"18px", background:"linear-gradient(135deg,rgba(14,165,233,0.28),rgba(20,184,166,0.09))", border:"1px solid rgba(14,165,233,0.55)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"30px", flexShrink:0, animation:"dualPulse 1.3s ease-in-out infinite", boxShadow:"0 0 28px rgba(14,165,233,0.3),inset 0 0 18px rgba(14,165,233,0.1)" }}>🫀</div>
            <div style={{ display:"flex", flexDirection:"column", gap:"5px" }}>
              <h1 style={{ color:"#fff", fontFamily:"Oxanium, sans-serif", fontSize:"34px", fontWeight:800, letterSpacing:"3px", lineHeight:1, textShadow:"0 0 30px rgba(14,165,233,0.45),0 0 70px rgba(20,184,166,0.18)", textTransform:"uppercase", margin:0 }}>
                Heart<span style={{ color:"#38bdf8", textShadow:"0 0 20px rgba(14,165,233,0.85)" }}>Beat</span> Bot
              </h1>
              <EcgCanvas isDark={isDark} />
              <p style={{ color:"rgba(255,255,255,0.48)", fontSize:"13px", fontFamily:"Space Mono, monospace", letterSpacing:"1.2px", textTransform:"uppercase", margin:0 }}>{t.tagline}</p>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"stretch", borderLeft:"1px solid rgba(14,165,233,0.14)" }}>
            {[
              { label: t.langBtn,               onClick: toggleLang },
              { label: isDark ? "☀️" : "🌙",    onClick: () => setIsDark(d => !d) },
              { label: `🗑️ ${t.clearLabel}`,   onClick: clearChat },
            ].map((btn, i) => (
              <button key={i} onClick={btn.onClick}
                style={{ background:"transparent", border:"none", borderLeft: i>0?"1px solid rgba(14,165,233,0.14)":"none", color:"rgba(255,255,255,0.72)", cursor:"pointer", padding:"0 20px", fontSize:"14px", fontFamily:"Space Mono,monospace", letterSpacing:"0.5px", textTransform:"uppercase", transition:"all 0.2s", display:"flex", alignItems:"center", gap:"6px", whiteSpace:"nowrap" }}
                onMouseEnter={e => { e.currentTarget.style.background="rgba(14,165,233,0.12)"; e.currentTarget.style.color="#fff"; }}
                onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="rgba(255,255,255,0.6)"; }}>
                {btn.label}
              </button>
            ))}
          </div>
        </header>

        {/* ── VITALS BAR ── */}
        <VitalsBar lang={lang} />

        {/* ── QUICK PROMPTS ── */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:"8px" }}>
          {Object.entries(t.qLabels).map(([key, label]) => (
            <button key={key} onClick={() => handleQuickPrompt(key)} disabled={isLoading}
              style={{ background:"var(--surface,#0c1020)", border:"1px solid var(--border,rgba(14,165,233,0.22))", borderRadius:"12px", padding:"12px 8px", cursor: isLoading?"not-allowed":"pointer", fontSize:"14px", color: accent, fontFamily:"Nunito,sans-serif", fontWeight:700, letterSpacing:"0.3px", transition:"all 0.2s", display:"flex", flexDirection:"column", alignItems:"center", gap:"5px", whiteSpace:"nowrap", overflow:"hidden", opacity: isLoading?0.5:1 }}
              onMouseEnter={e => { if(!isLoading){ e.currentTarget.style.background=isDark?"rgba(14,165,233,0.12)":"rgba(14,165,233,0.06)"; e.currentTarget.style.borderColor=accent; e.currentTarget.style.transform="translateY(-2px)"; }}}
              onMouseLeave={e => { e.currentTarget.style.background="var(--surface,#0c1020)"; e.currentTarget.style.borderColor="var(--border,rgba(14,165,233,0.22))"; e.currentTarget.style.transform="none"; }}>
              <span>{["📈","💔","🩺","🫀","⚡","🚨"][Object.keys(t.qLabels).indexOf(key)]}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* ── CHAT WINDOW ── */}
        <div style={{ background:"var(--surface,#0c1020)", border:"1px solid var(--border-light,rgba(14,165,233,0.1))", borderRadius:"20px", display:"flex", flexDirection:"column", overflow:"hidden", boxShadow:"0 8px 32px rgba(0,0,0,0.3)", flex:1 }}>
          {/* Messages */}
          <div style={{ flex:1, overflowY:"auto", padding:"24px 20px", minHeight:"380px", maxHeight:"500px" }}>
            {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
            <div ref={messagesEndRef} />
          </div>

          {/* Error */}
          {error && (
            <div style={{ margin:"0 18px 12px", background: isDark?"rgba(127,29,29,0.25)":"#fef2f2", border:`1px solid ${isDark?"rgba(220,38,38,0.45)":"#fca5a5"}`, borderLeft:`3px solid ${danger}`, borderRadius:"10px", padding:"12px 18px", fontSize:"15px", color: danger, fontFamily:"Space Mono,monospace" }}>
              ❌ {error}
            </div>
          )}

          {/* Input Area */}
          <div style={{ borderTop:"1px solid var(--border-light,rgba(14,165,233,0.1))", padding:"16px 20px", background: isDark?"rgba(9,13,26,0.8)":"rgba(240,243,249,0.8)" }}>
            {pendingImage && (
              <div style={{ display:"flex", alignItems:"center", gap:"12px", marginBottom:"12px", padding:"10px 16px", background:"rgba(14,165,233,0.08)", borderRadius:"12px", border:`1px solid var(--border,rgba(14,165,233,0.22))` }}>
                <img src={pendingImage.preview} alt="preview" style={{ width:"58px", height:"46px", objectFit:"cover", borderRadius:"8px", border:"1px solid var(--border)" }} />
                <span style={{ fontSize:"15px", color: accent, fontWeight:700, flex:1, fontFamily:"Space Mono,monospace" }}>{t.previewLabel}</span>
                <button onClick={() => setPendingImage(null)} style={{ background:"none", border:"none", color:"var(--text-muted,#8892a4)", cursor:"pointer", fontSize:"22px", lineHeight:1 }}>×</button>
              </div>
            )}
            <div style={{ display:"flex", gap:"10px", alignItems:"flex-end" }}>
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleFile} />
              <button onClick={() => fileInputRef.current?.click()}
                style={{ background:"var(--surface,#0c1020)", border:"1px solid var(--border)", color: accent, borderRadius:"14px", padding:"0 16px", height:"58px", cursor:"pointer", fontSize:"24px", flexShrink:0, transition:"all 0.22s" }}
                onMouseEnter={e => { e.currentTarget.style.background=isDark?"rgba(14,165,233,0.12)":"rgba(14,165,233,0.06)"; e.currentTarget.style.borderColor=accent; }}
                onMouseLeave={e => { e.currentTarget.style.background="var(--surface,#0c1020)"; e.currentTarget.style.borderColor="var(--border)"; }}>
                📎
              </button>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); sendMessage(); }}}
                placeholder={t.placeholder}
                rows={2}
                style={{ flex:1, borderRadius:"14px", border:`1px solid var(--border,rgba(14,165,233,0.22))`, padding:"17px 20px", fontSize:"18px", fontFamily:"Nunito,sans-serif", resize:"none", outline:"none", background:"var(--surface,#0c1020)", color:"var(--text,#eef2ff)", lineHeight:"1.65", transition:"border-color 0.2s,box-shadow 0.2s" }}
                onFocus={e => { e.target.style.borderColor=accent; e.target.style.boxShadow=`0 0 0 3px ${isDark?"rgba(14,165,233,0.22)":"rgba(14,165,233,0.16)"}`; }}
                onBlur={e => { e.target.style.borderColor="var(--border,rgba(14,165,233,0.22))"; e.target.style.boxShadow="none"; }}
              />
              <button onClick={() => sendMessage()} disabled={isLoading}
                style={{ background:"linear-gradient(135deg,#0284c7,#14b8a6)", color:"#fff", border:"none", borderRadius:"14px", padding:"0 28px", height:"58px", cursor: isLoading?"not-allowed":"pointer", fontSize:"24px", flexShrink:0, transition:"all 0.22s", boxShadow:`0 4px 22px ${isDark?"rgba(14,165,233,0.28)":"rgba(14,165,233,0.22)"}`, animation: isLoading?"pulseSend 1s infinite":"none" }}>
                {isLoading ? "⏳" : (lang === "ar" ? "◄" : "►")}
              </button>
            </div>
          </div>
        </div>

        {/* ── FOOTER ── */}
        <footer style={{ textAlign:"center", fontSize:"11px", color:"var(--text-faint,#3d4a5c)", padding:"6px 0 3px", fontFamily:"Space Mono,monospace", letterSpacing:"0.6px", textTransform:"uppercase" }}>
          {t.footer}
        </footer>
      </div>
    </div>
  );
}

// ─── STYLES OBJECT ───────────────────────────────────────────────────────────
const styles = {
  vitalBar:  { display:"flex", alignItems:"center", justifyContent:"space-between", background:"rgba(7,17,31,0.85)", border:"1px solid rgba(14,165,233,0.22)", borderRadius:"12px", padding:"10px 20px", gap:"8px", flexWrap:"wrap", backdropFilter:"blur(8px)" },
  vitalItem: { display:"flex", alignItems:"center", gap:"7px" },
  vitalDot:  { width:"7px", height:"7px", borderRadius:"50%", flexShrink:0 },
  vitalText: { fontSize:"13px", fontFamily:"Space Mono,monospace", letterSpacing:"1px", textTransform:"uppercase", color:"rgba(255,255,255,0.72)" },
};

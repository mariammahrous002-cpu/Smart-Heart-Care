import { useState, useEffect, useRef, useCallback } from "react";
import { apiFetch, getStoredAuth } from "./api";

// ─── TRANSLATIONS ────────────────────────────────────────────────────────────
const T = {
  en: {
    dir: "ltr",
    appTitle: "MediCare",
    appSub: "Smart Medication Reminder",
    nightMode: "🌙 Night",
    dayMode: "☀️ Day",
    langBtn: "عربي 🌐",
    addTitle: "Add New Medication",
    medName: "Medication Name",
    medNamePh: "e.g. Aspirin, Metformin...",
    dosage: "Dosage",
    dosagePh: "e.g. 500mg, 1 tablet",
    time: "Reminder Time",
    frequency: "Frequency",
    daily: "Daily",
    weekly: "Weekly",
    weekdays: "Select Days",
    addBtn: "＋ Add Reminder",
    upcomingTitle: "Upcoming Reminders",
    noMeds: "No medications added yet.",
    noMedsSub: "Add your first medication above to get started.",
    deleteBtn: "✕",
    takenBtn: "✓ Taken",
    snoozeBtn: "⏰ Snooze 10m",
    active: "Active",
    snoozed: "Snoozed",
    taken: "Taken Today",
    statsTitle: "Today's Overview",
    statTotal: "Total",
    statTaken: "Taken",
    statPending: "Pending",
    statSnoozed: "Snoozed",
    notifTitle: "💊 Medication Reminder",
    notifBody: (name, dose) => `Time to take ${name} — ${dose}`,
    notifGranted: "✅ Notifications enabled!",
    notifDenied: "⚠️ Please enable notifications in browser settings.",
    enableNotif: "🔔 Enable Notifications",
    days: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],
    daysLong: ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
    footerText: "MediCare — Your health companion",
    confirmDelete: "Remove this medication?",
    takenToast: (name) => `✅ ${name} marked as taken!`,
    snoozeToast: (name) => `⏰ ${name} snoozed for 10 minutes`,
    editNotes: "Notes (optional)",
    editNotesPh: "Special instructions...",
    colorLabel: "Pill Color",
    nextDose: "Next dose",
    every: "Every",
    on: "on",
  },
  ar: {
    dir: "rtl",
    appTitle: "ميدي كير",
    appSub: "تذكير الدواء الذكي",
    nightMode: "🌙 ليلي",
    dayMode: "☀️ نهاري",
    langBtn: "English 🌐",
    addTitle: "إضافة دواء جديد",
    medName: "اسم الدواء",
    medNamePh: "مثال: أسبرين، ميتفورمين...",
    dosage: "الجرعة",
    dosagePh: "مثال: 500 ملغ، قرص واحد",
    time: "وقت التذكير",
    frequency: "التكرار",
    daily: "يومي",
    weekly: "أسبوعي",
    weekdays: "اختر الأيام",
    addBtn: "＋ إضافة تذكير",
    upcomingTitle: "التذكيرات القادمة",
    noMeds: "لم تُضَف أدوية بعد.",
    noMedsSub: "أضف دواءك الأول من الأعلى للبدء.",
    deleteBtn: "✕",
    takenBtn: "✓ تم الأخذ",
    snoozeBtn: "⏰ تأجيل 10د",
    active: "نشط",
    snoozed: "مؤجل",
    taken: "تم اليوم",
    statsTitle: "ملخص اليوم",
    statTotal: "الإجمالي",
    statTaken: "تم أخذه",
    statPending: "معلّق",
    statSnoozed: "مؤجل",
    notifTitle: "💊 تذكير الدواء",
    notifBody: (name, dose) => `حان وقت تناول ${name} — ${dose}`,
    notifGranted: "✅ تم تفعيل الإشعارات!",
    notifDenied: "⚠️ يرجى تفعيل الإشعارات من إعدادات المتصفح.",
    enableNotif: "🔔 تفعيل الإشعارات",
    days: ["أحد","إثن","ثلا","أرب","خمي","جمع","سبت"],
    daysLong: ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],
    footerText: "ميدي كير — رفيق صحتك",
    confirmDelete: "هل تريد حذف هذا الدواء؟",
    takenToast: (name) => `✅ تم تسجيل أخذ ${name}!`,
    snoozeToast: (name) => `⏰ تم تأجيل ${name} لـ 10 دقائق`,
    editNotes: "ملاحظات (اختياري)",
    editNotesPh: "تعليمات خاصة...",
    colorLabel: "لون الحبة",
    nextDose: "الجرعة القادمة",
    every: "كل",
    on: "في",
  },
};

const PILL_COLORS = [
  { id: "blue",   hex: "#3b82f6", label: "Blue" },
  { id: "red",    hex: "#ef4444", label: "Red" },
  { id: "green",  hex: "#22c55e", label: "Green" },
  { id: "yellow", hex: "#eab308", label: "Yellow" },
  { id: "purple", hex: "#a855f7", label: "Purple" },
  { id: "pink",   hex: "#ec4899", label: "Pink" },
  { id: "orange", hex: "#f97316", label: "Orange" },
  { id: "teal",   hex: "#14b8a6", label: "Teal" },
];

function mapMedicationFromApi(medication) {
  return {
    id: medication.id,
    name: medication.drugName || "",
    dosage: medication.dosage || "",
    time: medication.reminderTime || "08:00",
    freq: medication.frequency || "daily",
    days: [],
    color: "blue",
    notes: "",
    status: medication.isActive === false ? "taken" : "pending",
    snoozeUntil: null,
    icon: "💊",
  };
}

function mapMedicationToApi(form) {
  return {
    drugName: form.name.trim(),
    dosage: form.dosage || null,
    frequency: form.freq || "daily",
    reminderTime: form.time || null,
    startDate: new Date().toISOString(),
  };
}

// ─── PARTICLE BG ─────────────────────────────────────────────────────────────
function ParticleBg({ dark }) {
  const cvs = useRef(null);
  useEffect(() => {
    const c = cvs.current; if (!c) return;
    const ctx = c.getContext("2d");
    let W, H, pts = [], raf;
    const resize = () => {
      W = c.width = c.offsetWidth;
      H = c.height = c.offsetHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    for (let i = 0; i < 60; i++) {
      pts.push({ x: Math.random()*1920, y: Math.random()*1080,
        vx: (Math.random()-.5)*.35, vy: (Math.random()-.5)*.35,
        r: Math.random()*2+.6, a: Math.random()*.5+.1 });
    }
    const draw = () => {
      ctx.clearRect(0,0,W,H);
      const base = dark ? "0,140,255" : "26,100,180";
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if(p.x<0) p.x=W; if(p.x>W) p.x=0;
        if(p.y<0) p.y=H; if(p.y>H) p.y=0;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle = `rgba(${base},${dark?p.a:p.a*.4})`;
        ctx.fill();
      });
      for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++) {
        const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y, d=Math.hypot(dx,dy);
        if(d<90) {
          ctx.beginPath(); ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y);
          ctx.strokeStyle=`rgba(${base},${dark?.1*(1-d/90):.04*(1-d/90)})`;
          ctx.lineWidth=.5; ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [dark]);
  return <canvas ref={cvs} style={{position:"fixed",inset:0,width:"100%",height:"100%",zIndex:0,pointerEvents:"none"}} />;
}

// ─── FLOATING PILLS ANIMATION ─────────────────────────────────────────────────
function FloatingPills({ dark }) {
  const pills = ["💊","💊","💊","💊","💊","💊","💊","💊"];
  return (
    <div style={{position:"fixed",inset:0,overflow:"hidden",zIndex:0,pointerEvents:"none"}}>
      {pills.map((p,i) => (
        <div key={i} style={{
          position:"absolute",
          left: `${8+i*12}%`,
          fontSize: `${1+Math.random()*.8}rem`,
          opacity: dark ? .07 : .05,
          animation: `floatPill ${12+i*2}s ${i*1.5}s infinite linear`,
          animationFillMode:"both",
        }}>{p}</div>
      ))}
    </div>
  );
}

// ─── TOAST ───────────────────────────────────────────────────────────────────
function Toast({ msg, onDone, dark }) {
  useEffect(() => { const t = setTimeout(onDone, 3200); return ()=>clearTimeout(t); }, [onDone]);
  return (
    <div style={{
      position:"fixed", bottom:"30px", left:"50%", transform:"translateX(-50%)",
      background: dark ? "rgba(10,30,70,.97)" : "rgba(255,255,255,.97)",
      color: dark ? "#a5d8ff" : "#1e3a6e",
      border: `1px solid ${dark?"rgba(0,140,255,.3)":"rgba(26,100,180,.2)"}`,
      borderRadius:"16px", padding:"14px 28px", fontWeight:700, fontSize:"1rem",
      boxShadow: dark ? "0 10px 40px rgba(0,100,255,.3)" : "0 10px 30px rgba(0,0,0,.12)",
      zIndex:9999, whiteSpace:"nowrap",
      animation:"toastIn .35s cubic-bezier(.175,.885,.32,1.275)",
      backdropFilter:"blur(12px)",
    }}>{msg}</div>
  );
}

// ─── CLOCK ───────────────────────────────────────────────────────────────────
function LiveClock({ dark }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(id); }, []);
  const h = now.getHours().toString().padStart(2,"0");
  const m = now.getMinutes().toString().padStart(2,"0");
  const s = now.getSeconds().toString().padStart(2,"0");
  return (
    <div style={{fontFamily:"'Courier New',monospace", fontSize:"1.6rem", fontWeight:900,
      color: dark?"#60b8ff":"#1a4e8c", letterSpacing:"3px",
      textShadow: dark?"0 0 12px rgba(0,140,255,.6)":"none",
      animation:"pulseGlow 2s infinite"}}>
      {h}:{m}<span style={{opacity:.5,fontSize:"1.1rem"}}>:{s}</span>
    </div>
  );
}

// ─── RING ANIMATION ──────────────────────────────────────────────────────────
function PulseRing({ color }) {
  return (
    <div style={{position:"relative",display:"inline-flex",alignItems:"center",justifyContent:"center"}}>
      {[0,1,2].map(i=>(
        <div key={i} style={{
          position:"absolute", borderRadius:"50%",
          border:`2px solid ${color}`,
          width:`${40+i*20}px`, height:`${40+i*20}px`,
          opacity:0,
          animation:`ring ${1.8+i*.4}s ${i*.3}s infinite ease-out`,
        }}/>
      ))}
      <div style={{fontSize:"1.4rem",zIndex:1}}>💊</div>
    </div>
  );
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
export default function MediCare() {
  const [lang, setLang] = useState("en");
  const [dark, setDark] = useState(false);
  const [meds, setMeds] = useState([]);
  const [form, setForm] = useState({ name:"", dosage:"", time:"08:00", freq:"daily", days:[], color:"blue", notes:"" });
  const [toast, setToast] = useState(null);
  const [notifPerm, setNotifPerm] = useState(typeof Notification!=="undefined" ? Notification.permission : "default");
  const [animAdd, setAnimAdd] = useState(false);
  const [activeTab, setActiveTab] = useState("all"); // all | pending | taken
  const [isSyncing, setIsSyncing] = useState(false);
  const t = T[lang];

  // ── Theme tokens ──
  const bg     = dark ? "linear-gradient(145deg,#020c1e 0%,#050f2a 60%,#030a18 100%)" : "linear-gradient(145deg,#eef6ff 0%,#dbeeff 60%,#f0f8ff 100%)";
  const cardBg = dark ? "rgba(8,22,55,.92)"     : "rgba(255,255,255,.93)";
  const cardBorder = dark ? "rgba(0,140,255,.18)" : "rgba(26,100,180,.12)";
  const textPri = dark ? "#c8e4ff" : "#0d2145";
  const textSec = dark ? "#6baed4" : "#4a6fa8";
  const inputBg  = dark ? "rgba(5,18,50,.8)"   : "rgba(240,248,255,.9)";
  const inputBor = dark ? "rgba(0,120,255,.25)" : "rgba(26,100,180,.2)";
  const accentGrad = "linear-gradient(135deg,#1a6bb5,#00b4ff)";
  const headerBg = dark ? "linear-gradient(135deg,#030d22,#071830)" : "linear-gradient(135deg,#1a5fa5,#0d4080)";

  // ── Notification ──
  const requestNotif = async () => {
    if(typeof Notification==="undefined") return;
    const p = await Notification.requestPermission();
    setNotifPerm(p);
    showToast(p==="granted" ? t.notifGranted : t.notifDenied);
  };

  const fireNotif = useCallback((med) => {
    if(notifPerm==="granted") {
      new Notification(t.notifTitle, { body: t.notifBody(med.name, med.dosage), icon:"💊" });
    }
  }, [notifPerm, t]);

  // ── Reminder checker ──
  useEffect(() => {
    const tick = setInterval(() => {
      const now = new Date();
      const hhmm = `${now.getHours().toString().padStart(2,"0")}:${now.getMinutes().toString().padStart(2,"0")}`;
      const dow = now.getDay();
      setMeds(prev => prev.map(med => {
        if(med.status==="taken") return med;
        if(med.snoozeUntil && now < new Date(med.snoozeUntil)) return med;
        const timeMatch = med.time === hhmm;
        const dayMatch = med.freq==="daily" || med.days.includes(dow);
        if(timeMatch && dayMatch) {
          fireNotif(med);
          return { ...med, snoozeUntil: null };
        }
        return med;
      }));
    }, 10000);
    return () => clearInterval(tick);
  }, [fireNotif]);

  const showToast = (msg) => setToast(msg);

  useEffect(() => {
    let mounted = true;

    const loadMedications = async () => {
      if (!getStoredAuth()?.token) return;

      setIsSyncing(true);
      try {
        const data = await apiFetch("/api/Medications/me");
        if (mounted) setMeds((data || []).map(mapMedicationFromApi));
      } catch (error) {
        if (mounted) setToast(error.message || (lang === "en" ? "Unable to load medications from the backend." : "تعذر تحميل الأدوية من الخادم الخلفي."));
      } finally {
        if (mounted) setIsSyncing(false);
      }
    };

    loadMedications();
    return () => {
      mounted = false;
    };
  }, [lang]);

  const addMed = async () => {
    if(!form.name.trim() || !form.time) return;

    if (!getStoredAuth()?.token) {
      showToast(lang === "en" ? "Please sign in as a patient to save medication reminders." : "يرجى تسجيل الدخول كمريض لحفظ تذكيرات الدواء.");
      return;
    }

    setIsSyncing(true);
    try {
      const saved = await apiFetch("/api/Medications", {
        method: "POST",
        body: mapMedicationToApi(form),
      });
      const newMed = mapMedicationFromApi(saved);
      setMeds(p => [newMed, ...p]);
      setForm({ name:"", dosage:"", time:"08:00", freq:"daily", days:[], color:"blue", notes:"" });
      setAnimAdd(true); setTimeout(()=>setAnimAdd(false),600);
      showToast(lang==="en" ? `✅ ${newMed.name} reminder added!` : `✅ تمت إضافة تذكير ${newMed.name}!`);
    } catch (error) {
      showToast(error.message || (lang === "en" ? "Unable to add medication." : "تعذر إضافة الدواء."));
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteMed = async (id) => {
    const med = meds.find(m=>m.id===id);
    if(window.confirm(t.confirmDelete)) {
      setIsSyncing(true);
      try {
        await apiFetch(`/api/Medications/${id}`, { method: "DELETE" });
        setMeds(p=>p.filter(m=>m.id!==id));
        showToast(lang==="en" ? `🗑 ${med?.name} removed` : `🗑 تم حذف ${med?.name}`);
      } catch (error) {
        showToast(error.message || (lang === "en" ? "Unable to delete medication." : "تعذر حذف الدواء."));
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const markTaken = (id) => {
    const med = meds.find(m=>m.id===id);
    setMeds(p=>p.map(m=>m.id===id ? {...m, status:"taken"} : m));
    showToast(t.takenToast(med?.name||""));
  };

  const snoozeMed = (id) => {
    const med = meds.find(m=>m.id===id);
    const until = new Date(Date.now()+10*60*1000);
    setMeds(p=>p.map(m=>m.id===id ? {...m, status:"snoozed", snoozeUntil:until.toISOString()} : m));
    showToast(t.snoozeToast(med?.name||""));
  };

  const toggleDay = (d) => {
    setForm(p=>({ ...p, days: p.days.includes(d) ? p.days.filter(x=>x!==d) : [...p.days, d] }));
  };

  const filteredMeds = meds.filter(m => {
    if(activeTab==="pending") return m.status==="pending"||m.status==="snoozed";
    if(activeTab==="taken") return m.status==="taken";
    return true;
  });

  const stats = {
    total: meds.length,
    taken: meds.filter(m=>m.status==="taken").length,
    pending: meds.filter(m=>m.status==="pending").length,
    snoozed: meds.filter(m=>m.status==="snoozed").length,
  };

  const getStatusStyle = (status) => {
    const s = {
      pending: { bg:"rgba(0,180,255,.12)", color:"#00b4ff", label:t.active },
      snoozed: { bg:"rgba(251,191,36,.12)", color:"#fbbf24", label:t.snoozed },
      taken:   { bg:"rgba(34,197,94,.12)", color:"#22c55e", label:t.taken },
    };
    return s[status] || s.pending;
  };

  const colorOf = (id) => PILL_COLORS.find(c=>c.id===id)?.hex || "#3b82f6";

  // ─── CSS Keyframes ────────────────────────────────────────────────────────
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Orbitron:wght@700;900&display=swap');
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:'Nunito',sans-serif; }
    @keyframes floatPill {
      0%   { transform:translateY(110vh) rotate(0deg); opacity:0; }
      5%   { opacity:1; }
      95%  { opacity:1; }
      100% { transform:translateY(-10vh) rotate(360deg); opacity:0; }
    }
    @keyframes ring {
      0%   { transform:scale(.6); opacity:.7; }
      100% { transform:scale(2.2); opacity:0; }
    }
    @keyframes pulseGlow {
      0%,100% { opacity:1; }
      50%     { opacity:.7; }
    }
    @keyframes slideIn {
      from { opacity:0; transform:translateY(28px) scale(.97); }
      to   { opacity:1; transform:translateY(0) scale(1); }
    }
    @keyframes fadeIn {
      from { opacity:0; } to { opacity:1; }
    }
    @keyframes toastIn {
      from { opacity:0; transform:translateX(-50%) translateY(20px); }
      to   { opacity:1; transform:translateX(-50%) translateY(0); }
    }
    @keyframes shimmer {
      0%   { background-position:0% 50%; }
      50%  { background-position:100% 50%; }
      100% { background-position:0% 50%; }
    }
    @keyframes addPop {
      0%   { transform:scale(1); }
      50%  { transform:scale(1.04); box-shadow:0 0 30px rgba(0,180,255,.5); }
      100% { transform:scale(1); }
    }
    @keyframes headerFloat {
      0%,100% { transform:translateY(0); }
      50%     { transform:translateY(-4px); }
    }
    @keyframes spin { to { transform:rotate(360deg); } }
    @keyframes progressFill {
      from { width:0%; }
    }
    @keyframes dot {
      0%,80%,100% { transform:scale(0); }
      40%         { transform:scale(1); }
    }
    input:focus, select:focus, textarea:focus {
      outline:none;
      border-color: #00b4ff !important;
      box-shadow: 0 0 0 3px rgba(0,180,255,.18) !important;
    }
    input::placeholder, textarea::placeholder { opacity:.5; }
    ::-webkit-scrollbar { width:6px; }
    ::-webkit-scrollbar-track { background:transparent; }
    ::-webkit-scrollbar-thumb { background:rgba(0,140,255,.3); border-radius:10px; }
    .med-card { animation: slideIn .45s cubic-bezier(.175,.885,.32,1.275) both; }
    .med-card:hover { transform:translateY(-4px) !important; }
    .ctrl-btn:hover { filter:brightness(1.15); transform:translateY(-2px) scale(1.04); }
    .tab-btn:hover  { filter:brightness(1.1); }
    .add-btn:hover  { filter:brightness(1.1); transform:translateY(-2px); box-shadow:0 12px 35px rgba(0,180,255,.45) !important; }
    .day-btn:hover  { filter:brightness(1.1); }
    .action-btn:hover { filter:brightness(1.1); transform:translateY(-1px); }
    .color-dot:hover { transform:scale(1.25); }
    .stat-card:hover { transform:translateY(-4px); }
  `;

  // ─── Render ───────────────────────────────────────────────────────────────
  const S = {
    wrap:  { minHeight:"100vh", background:bg, direction:t.dir, fontFamily:"'Nunito',sans-serif", position:"relative", transition:"all .4s ease", overflowX:"hidden" },
    card:  { background:cardBg, border:`1px solid ${cardBorder}`, borderRadius:"22px", backdropFilter:"blur(16px)", boxShadow: dark?"0 8px 32px rgba(0,0,0,.45)":"0 8px 28px rgba(0,0,0,.1)", transition:"all .35s ease" },
    input: { width:"100%", padding:"12px 16px", background:inputBg, border:`1.5px solid ${inputBor}`, borderRadius:"12px", color:textPri, fontSize:".97rem", fontFamily:"'Nunito',sans-serif", transition:"all .3s", fontWeight:600 },
    label: { display:"block", fontWeight:800, fontSize:".85rem", color:textSec, marginBottom:"7px", letterSpacing:".4px", textTransform:"uppercase" },
  };

  return (
    <div style={S.wrap}>
      <style>{css}</style>
      <ParticleBg dark={dark} />
      <FloatingPills dark={dark} />

      {/* ── HEADER ── */}
      <header style={{ background:headerBg, padding:"0 24px", position:"sticky", top:0, zIndex:100,
        boxShadow: dark?"0 4px 30px rgba(0,50,180,.4)":"0 4px 20px rgba(0,0,0,.18)",
        borderBottom: dark?"1px solid rgba(0,140,255,.2)":"1px solid rgba(255,255,255,.2)" }}>
        <div style={{ maxWidth:"1200px", margin:"0 auto", height:"72px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:"16px" }}>
          
          {/* Logo */}
          <div style={{ display:"flex", alignItems:"center", gap:"12px", animation:"headerFloat 4s infinite ease-in-out" }}>
            <div style={{ width:"44px", height:"44px", borderRadius:"14px", background:"rgba(255,255,255,.15)",
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.5rem",
              backdropFilter:"blur(8px)", border:"1px solid rgba(255,255,255,.2)" }}>
              <PulseRing color="#00b4ff" />
            </div>
            <div>
              <div style={{ fontFamily:"'Orbitron',monospace", fontSize:"1.3rem", fontWeight:900,
                background:"linear-gradient(90deg,#fff,#90d0ff)", WebkitBackgroundClip:"text",
                WebkitTextFillColor:"transparent", letterSpacing:"1px" }}>
                {t.appTitle}
              </div>
              <div style={{ color:"rgba(255,255,255,.65)", fontSize:".72rem", fontWeight:600, letterSpacing:".5px" }}>
                {t.appSub}
              </div>
            </div>
          </div>

          {/* Center clock */}
          <LiveClock dark={dark} />

          {/* Controls */}
          <div style={{ display:"flex", gap:"10px", alignItems:"center" }}>
            {notifPerm!=="granted" && (
              <button className="ctrl-btn" onClick={requestNotif}
                style={{ background:"rgba(255,255,255,.12)", border:"1px solid rgba(255,255,255,.25)",
                  color:"#fff", padding:"9px 16px", borderRadius:"30px", cursor:"pointer",
                  fontWeight:800, fontSize:".82rem", transition:"all .25s", backdropFilter:"blur(8px)",
                  whiteSpace:"nowrap" }}>
                {t.enableNotif}
              </button>
            )}
            <button className="ctrl-btn" onClick={()=>setLang(l=>l==="en"?"ar":"en")}
              style={{ background:"rgba(255,255,255,.12)", border:"1px solid rgba(255,255,255,.25)",
                color:"#fff", padding:"9px 16px", borderRadius:"30px", cursor:"pointer",
                fontWeight:800, fontSize:".9rem", transition:"all .25s", backdropFilter:"blur(8px)" }}>
              {t.langBtn}
            </button>
            <button className="ctrl-btn" onClick={()=>setDark(d=>!d)}
              style={{ background: dark?"rgba(255,220,50,.18)":"rgba(255,255,255,.18)",
                border:"1px solid rgba(255,255,255,.25)", color:"#fff",
                padding:"9px 16px", borderRadius:"30px", cursor:"pointer",
                fontWeight:800, fontSize:".9rem", transition:"all .25s", backdropFilter:"blur(8px)" }}>
              {dark ? t.dayMode : t.nightMode}
            </button>
          </div>
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main style={{ maxWidth:"1200px", margin:"0 auto", padding:"32px 20px 60px", position:"relative", zIndex:5 }}>

        {/* ── STATS ROW ── */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"16px", marginBottom:"32px" }}>
          {[
            { label:t.statTotal,   val:stats.total,   icon:"📋", col:"#00b4ff" },
            { label:t.statTaken,   val:stats.taken,   icon:"✅", col:"#22c55e" },
            { label:t.statPending, val:stats.pending, icon:"⏳", col:"#f97316" },
            { label:t.statSnoozed, val:stats.snoozed, icon:"😴", col:"#fbbf24" },
          ].map((s,i)=>(
            <div key={i} className="stat-card" style={{ ...S.card, padding:"20px 18px", textAlign:"center",
              transition:"all .35s ease", animation:`slideIn .5s ${i*.08}s both`,
              background: dark ? `rgba(8,22,55,.92)` : `rgba(255,255,255,.93)` }}>
              <div style={{ fontSize:"1.8rem", marginBottom:"6px" }}>{s.icon}</div>
              <div style={{ fontSize:"2rem", fontWeight:900, color:s.col,
                textShadow: dark?`0 0 12px ${s.col}50`:"none" }}>{s.val}</div>
              <div style={{ fontSize:".8rem", fontWeight:700, color:textSec, textTransform:"uppercase", letterSpacing:".5px" }}>{s.label}</div>
              {/* mini progress bar */}
              <div style={{ marginTop:"10px", height:"3px", background: dark?"rgba(255,255,255,.07)":"rgba(0,0,0,.07)", borderRadius:"10px", overflow:"hidden" }}>
                <div style={{ height:"100%", background:s.col, borderRadius:"10px",
                  width: stats.total>0 ? `${(s.val/stats.total)*100}%` : "0%",
                  transition:"width 1s ease", boxShadow: dark?`0 0 6px ${s.col}`:"none" }} />
              </div>
            </div>
          ))}
        </div>

        {/* ── TWO-COLUMN LAYOUT ── */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1.6fr", gap:"28px", alignItems:"start" }}>

          {/* ── ADD FORM ── */}
          <div style={{ ...S.card, padding:"28px", animation:`slideIn .5s .1s both`,
            ...(animAdd ? { animation:"addPop .6s ease" } : {}),
            background: dark?"rgba(8,22,55,.94)":"rgba(255,255,255,.96)" }}>
            {/* Decorative top bar */}
            <div style={{ height:"4px", background:accentGrad,
              margin:"-28px -28px 24px", borderRadius:"22px 22px 0 0",
              backgroundSize:"200% 200%", animation:"shimmer 3s infinite" }} />

            <h2 style={{ fontSize:"1.25rem", fontWeight:900, color:textPri, marginBottom:"22px",
              display:"flex", alignItems:"center", gap:"10px" }}>
              <span style={{ width:"32px", height:"32px", background:accentGrad, borderRadius:"10px",
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:".95rem" }}>＋</span>
              {t.addTitle}
            </h2>

            {/* Name */}
            <div style={{ marginBottom:"16px" }}>
              <label style={S.label}>{t.medName}</label>
              <input style={S.input} placeholder={t.medNamePh} value={form.name}
                onChange={e=>setForm(p=>({...p,name:e.target.value}))} />
            </div>

            {/* Dosage */}
            <div style={{ marginBottom:"16px" }}>
              <label style={S.label}>{t.dosage}</label>
              <input style={S.input} placeholder={t.dosagePh} value={form.dosage}
                onChange={e=>setForm(p=>({...p,dosage:e.target.value}))} />
            </div>

            {/* Time + Frequency row */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px", marginBottom:"16px" }}>
              <div>
                <label style={S.label}>{t.time}</label>
                <input type="time" style={S.input} value={form.time}
                  onChange={e=>setForm(p=>({...p,time:e.target.value}))} />
              </div>
              <div>
                <label style={S.label}>{t.frequency}</label>
                <select style={{...S.input, cursor:"pointer"}} value={form.freq}
                  onChange={e=>setForm(p=>({...p,freq:e.target.value,days:[]}))}>
                  <option value="daily">{t.daily}</option>
                  <option value="weekly">{t.weekly}</option>
                </select>
              </div>
            </div>

            {/* Weekly days */}
            {form.freq==="weekly" && (
              <div style={{ marginBottom:"16px", animation:"fadeIn .3s ease" }}>
                <label style={S.label}>{t.weekdays}</label>
                <div style={{ display:"flex", gap:"6px", flexWrap:"wrap" }}>
                  {t.days.map((d,i)=>(
                    <button key={i} className="day-btn"
                      onClick={()=>toggleDay(i)}
                      style={{ padding:"7px 11px", borderRadius:"10px", fontWeight:800, fontSize:".8rem",
                        border:"none", cursor:"pointer", transition:"all .2s",
                        background: form.days.includes(i) ? accentGrad : (dark?"rgba(255,255,255,.07)":"rgba(26,100,180,.1)"),
                        color: form.days.includes(i) ? "#fff" : textSec,
                        boxShadow: form.days.includes(i) ? "0 3px 10px rgba(0,180,255,.3)" : "none" }}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pill Color */}
            <div style={{ marginBottom:"16px" }}>
              <label style={S.label}>{t.colorLabel}</label>
              <div style={{ display:"flex", gap:"9px", flexWrap:"wrap" }}>
                {PILL_COLORS.map(c=>(
                  <div key={c.id} className="color-dot"
                    onClick={()=>setForm(p=>({...p,color:c.id}))}
                    style={{ width:"28px", height:"28px", borderRadius:"50%",
                      background:c.hex, cursor:"pointer", transition:"all .2s",
                      border: form.color===c.id ? `3px solid ${dark?"#fff":"#1a4e8c"}` : "3px solid transparent",
                      boxShadow: form.color===c.id ? `0 0 10px ${c.hex}` : "none" }} />
                ))}
              </div>
            </div>

            {/* Notes */}
            <div style={{ marginBottom:"22px" }}>
              <label style={S.label}>{t.editNotes}</label>
              <textarea style={{...S.input, minHeight:"70px", resize:"vertical"}}
                placeholder={t.editNotesPh} value={form.notes}
                onChange={e=>setForm(p=>({...p,notes:e.target.value}))} />
            </div>

            {/* Add button */}
            <button className="add-btn" onClick={addMed} disabled={isSyncing}
              style={{ width:"100%", padding:"15px", background:accentGrad,
                color:"#fff", border:"none", borderRadius:"14px", fontWeight:900,
                fontSize:"1.05rem", cursor:isSyncing?"not-allowed":"pointer", opacity:isSyncing ? 0.75 : 1, transition:"all .3s",
                boxShadow:"0 8px 25px rgba(0,180,255,.3)", letterSpacing:".5px",
                fontFamily:"'Nunito',sans-serif", backgroundSize:"200% 200%",
                animation:"shimmer 4s infinite" }}>
              {t.addBtn}
            </button>
          </div>

          {/* ── MEDICATION LIST ── */}
          <div style={{ animation:`slideIn .5s .2s both` }}>

            {/* Tabs */}
            <div style={{ display:"flex", gap:"8px", marginBottom:"20px",
              background: dark?"rgba(8,22,55,.7)":"rgba(255,255,255,.7)",
              borderRadius:"14px", padding:"6px",
              border:`1px solid ${cardBorder}`, backdropFilter:"blur(12px)" }}>
              {[["all","🗂 "+( lang==="en"?"All":"الكل")],
                ["pending","⏳ "+(lang==="en"?"Pending":"معلّق")],
                ["taken","✅ "+(lang==="en"?"Taken":"مأخوذ")]].map(([key,label])=>(
                <button key={key} className="tab-btn"
                  onClick={()=>setActiveTab(key)}
                  style={{ flex:1, padding:"10px 12px", borderRadius:"10px", border:"none",
                    cursor:"pointer", fontWeight:800, fontSize:".88rem", transition:"all .25s",
                    fontFamily:"'Nunito',sans-serif",
                    background: activeTab===key ? accentGrad : "transparent",
                    color: activeTab===key ? "#fff" : textSec,
                    boxShadow: activeTab===key ? "0 4px 14px rgba(0,180,255,.3)" : "none" }}>
                  {label}
                </button>
              ))}
            </div>

            <h2 style={{ fontSize:"1.2rem", fontWeight:900, color:textPri, marginBottom:"16px",
              display:"flex", alignItems:"center", gap:"8px" }}>
              <span style={{ color:"#00b4ff" }}>◆</span> {t.upcomingTitle}
              <span style={{ background:accentGrad, color:"#fff", borderRadius:"20px",
                padding:"2px 10px", fontSize:".8rem", fontWeight:900 }}>
                {filteredMeds.length}
              </span>
            </h2>

            {filteredMeds.length===0 ? (
              <div style={{ ...S.card, padding:"52px 32px", textAlign:"center",
                background: dark?"rgba(8,22,55,.85)":"rgba(255,255,255,.9)" }}>
                <div style={{ fontSize:"3.5rem", marginBottom:"16px", opacity:.4 }}>💊</div>
                <div style={{ color:textPri, fontWeight:800, fontSize:"1.1rem", marginBottom:"8px" }}>{t.noMeds}</div>
                <div style={{ color:textSec, fontSize:".9rem" }}>{t.noMedsSub}</div>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
                {filteredMeds.map((med, idx)=>{
                  const st = getStatusStyle(med.status);
                  const col = colorOf(med.color);
                  return (
                    <div key={med.id} className="med-card"
                      style={{ ...S.card, padding:"0", overflow:"hidden", position:"relative",
                        animationDelay:`${idx*.06}s`,
                        background: dark?"rgba(8,22,55,.93)":"rgba(255,255,255,.97)" }}>
                      {/* left accent stripe */}
                      <div style={{ position:"absolute", left:0, top:0, bottom:0, width:"5px",
                        background:col, borderRadius:"22px 0 0 22px",
                        boxShadow: dark?`0 0 12px ${col}60`:"none" }} />

                      <div style={{ padding:"18px 18px 18px 22px" }}>
                        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:"12px" }}>
                          {/* Icon + Info */}
                          <div style={{ display:"flex", gap:"14px", alignItems:"center", flex:1 }}>
                            <div style={{ width:"48px", height:"48px", borderRadius:"14px", flexShrink:0,
                              display:"flex", alignItems:"center", justifyContent:"center",
                              background:`${col}22`, fontSize:"1.5rem",
                              border:`2px solid ${col}44` }}>
                              💊
                            </div>
                            <div style={{ flex:1, minWidth:0 }}>
                              <div style={{ fontWeight:900, fontSize:"1.08rem", color:textPri,
                                whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                                {med.name}
                              </div>
                              <div style={{ display:"flex", gap:"8px", flexWrap:"wrap", marginTop:"4px" }}>
                                {med.dosage && (
                                  <span style={{ fontSize:".78rem", fontWeight:700, color:textSec,
                                    background: dark?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)",
                                    padding:"2px 8px", borderRadius:"8px" }}>
                                    {med.dosage}
                                  </span>
                                )}
                                <span style={{ fontSize:".78rem", fontWeight:800, color:"#00b4ff",
                                  background:"rgba(0,180,255,.1)", padding:"2px 8px", borderRadius:"8px",
                                  display:"flex", alignItems:"center", gap:"4px" }}>
                                  🕐 {med.time}
                                </span>
                                <span style={{ fontSize:".78rem", fontWeight:700, color:st.color,
                                  background:st.bg, padding:"2px 8px", borderRadius:"8px" }}>
                                  {st.label}
                                </span>
                              </div>
                              {/* Frequency info */}
                              <div style={{ fontSize:".78rem", color:textSec, marginTop:"5px", fontWeight:600, opacity:.8 }}>
                                {med.freq==="daily"
                                  ? `${t.every} ${lang==="en"?"day":"يوم"}`
                                  : `${t.every} ${t.on}: ${med.days.map(d=>t.days[d]).join(", ")||"—"}`}
                              </div>
                              {med.notes && (
                                <div style={{ fontSize:".75rem", color:textSec, marginTop:"4px",
                                  fontStyle:"italic", opacity:.7 }}>
                                  📝 {med.notes}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Delete */}
                          <button onClick={()=>deleteMed(med.id)}
                            style={{ background:"rgba(239,68,68,.12)", border:"none", color:"#ef4444",
                              width:"32px", height:"32px", borderRadius:"10px", cursor:"pointer",
                              fontWeight:900, fontSize:"1rem", transition:"all .2s", flexShrink:0,
                              display:"flex", alignItems:"center", justifyContent:"center" }}>
                            ✕
                          </button>
                        </div>

                        {/* Action buttons */}
                        {med.status!=="taken" && (
                          <div style={{ display:"flex", gap:"10px", marginTop:"14px",
                            borderTop:`1px solid ${dark?"rgba(255,255,255,.06)":"rgba(0,0,0,.06)"}`,
                            paddingTop:"12px" }}>
                            <button className="action-btn" onClick={()=>markTaken(med.id)}
                              style={{ flex:1, padding:"9px 14px", background:"rgba(34,197,94,.15)",
                                color:"#22c55e", border:"1.5px solid rgba(34,197,94,.3)",
                                borderRadius:"10px", fontWeight:800, fontSize:".85rem",
                                cursor:"pointer", transition:"all .2s", fontFamily:"'Nunito',sans-serif" }}>
                              {t.takenBtn}
                            </button>
                            <button className="action-btn" onClick={()=>snoozeMed(med.id)}
                              style={{ flex:1, padding:"9px 14px", background:"rgba(251,191,36,.12)",
                                color:"#fbbf24", border:"1.5px solid rgba(251,191,36,.25)",
                                borderRadius:"10px", fontWeight:800, fontSize:".85rem",
                                cursor:"pointer", transition:"all .2s", fontFamily:"'Nunito',sans-serif" }}>
                              {t.snoozeBtn}
                            </button>
                          </div>
                        )}

                        {/* Progress bar at bottom */}
                        <div style={{ marginTop:"10px", height:"2px",
                          background: dark?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)",
                          borderRadius:"10px", overflow:"hidden" }}>
                          <div style={{ height:"100%", width: med.status==="taken"?"100%":"45%",
                            background: med.status==="taken" ? "#22c55e" : col,
                            borderRadius:"10px", transition:"width 1s ease",
                            boxShadow: dark?`0 0 6px ${col}`:"none" }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── TIPS BANNER ── */}
        <div style={{ ...S.card, marginTop:"32px", padding:"24px 28px",
          background: dark ? "rgba(0,30,80,.7)" : "rgba(26,100,180,.06)",
          border: `1px solid ${dark?"rgba(0,140,255,.2)":"rgba(26,100,180,.15)"}`,
          display:"flex", gap:"20px", alignItems:"center", flexWrap:"wrap",
          animation:"slideIn .5s .3s both" }}>
          <div style={{ fontSize:"2.2rem" }}>💡</div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:900, color:"#00b4ff", marginBottom:"4px", fontSize:".95rem" }}>
              {lang==="en" ? "Health Tips" : "نصائح صحية"}
            </div>
            <div style={{ color:textSec, fontSize:".88rem", lineHeight:1.65 }}>
              {lang==="en"
                ? "Consistency is key — taking your medications at the same time every day improves effectiveness. Always consult your doctor before changing any dosage."
                : "الانتظام هو المفتاح — تناول أدويتك في نفس الوقت يومياً يحسن فعاليتها. استشر طبيبك دائماً قبل تغيير أي جرعة."}
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:"6px", opacity:.7 }}>
            {["💊 On time","🔔 Notified","📋 Tracked"].map((item,i)=>(
              <div key={i} style={{ fontSize:".78rem", fontWeight:700, color:textSec }}>{item}</div>
            ))}
          </div>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer style={{ background: dark?"linear-gradient(135deg,#020810,#030d22)":"linear-gradient(135deg,#0d4080,#08305e)",
        padding:"28px 24px", textAlign:"center", position:"relative", zIndex:5 }}>
        <div style={{ position:"absolute", top:0, left:"10%", right:"10%", height:"2px",
          background:"linear-gradient(90deg,transparent,#00b4ff,#4a9be6,transparent)", borderRadius:"2px" }} />
        <div style={{ color:"rgba(255,255,255,.7)", fontSize:".88rem", fontWeight:700 }}>
          💊 {t.footerText}
        </div>
      </footer>

      {/* ── TOAST ── */}
      {toast && <Toast msg={toast} dark={dark} onDone={()=>setToast(null)} />}
    </div>
  );
}

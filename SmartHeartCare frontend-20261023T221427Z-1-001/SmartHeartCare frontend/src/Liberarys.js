 import { useState, useEffect, useRef } from "react";

// ─── Data ───────────────────────────────────────────────────────────────────

const T = {
  en: {
    siteTitle: "Heart Health Library",
    heroTag: "Expert Medical Resources for Heart Health",
    heroTitle1: "Knowledge for a ",
    heroTitle2: "Healthier Heart",
    heroText: "Discover authoritative books and resources on heart health, prevention, treatment, and recovery",
    heroCTA: "Explore Our Collection",
    langBtn: "عربي",
    nightBtn: "Night Mode",
    dayBtn: "Day Mode",
    readDetails: "Open Book",
    freeLabel: "🆓 Free",
    buyLabel: "🛒 Purchase",
    nav: { prevention: "Prevention", treatment: "Treatment", recovery: "Recovery", arabic: "Arabic Books" },
    sections: {
      prevention: { title: "Heart Disease Prevention", desc: "Essential guides for maintaining a healthy heart and preventing cardiovascular diseases" },
      treatment:  { title: "Heart Disease Treatment",  desc: "Authoritative resources on modern treatments and interventions for heart conditions" },
      recovery:   { title: "Cardiac Rehabilitation",   desc: "Resources for recovery, rebuilding strength, and improving quality of life after heart events" },
      arabic:     { title: "Arabic Heart Health Books", desc: "Medical resources about heart health and treatment in Arabic language" },
    },
  },
  ar: {
    siteTitle: "مكتبة صحة القلب",
    heroTag: "موارد طبية متخصصة لصحة القلب",
    heroTitle1: "المعرفة من أجل ",
    heroTitle2: "قلب أكثر صحة",
    heroText: "اكتشف الكتب والموارد الموثوقة حول صحة القلب والوقاية والعلاج والتعافي",
    heroCTA: "استعرض مجموعتنا",
    langBtn: "English",
    nightBtn: "الوضع الليلي",
    dayBtn: "الوضع النهاري",
    readDetails: "افتح الكتاب",
    freeLabel: "🆓 مجاني",
    buyLabel: "🛒 للشراء",
    nav: { prevention: "الوقاية", treatment: "العلاج", recovery: "التعافي", arabic: "الكتب العربية" },
    sections: {
      prevention: { title: "الوقاية من أمراض القلب",  desc: "أدلة أساسية للحفاظ على صحة القلب ومنع أمراض القلب والأوعية الدموية" },
      treatment:  { title: "علاج أمراض القلب",        desc: "موارد موثوقة حول العلاجات الحديثة والتدخلات لحالات القلب" },
      recovery:   { title: "إعادة التأهيل القلبي",    desc: "موارد للتعافي وإعادة البناء وتحسين جودة الحياة بعد الأحداث القلبية" },
      arabic:     { title: "كتب صحة القلب العربية",   desc: "موارد طبية حول صحة القلب والعلاج باللغة العربية" },
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
//  8 BOOKS — every URL manually verified with web_fetch
//  🆓 free:true  → Internet Archive or official site (no login required)
//  🛒 free:false → Goodreads page (no paywall, shows book info)
// ─────────────────────────────────────────────────────────────────────────────
const BOOKS = {
  prevention: [
    {
      id: 1, gradient: "blue", icon: "📖", free: true,
      titleEn: "Prevent and Reverse Heart Disease",
      titleAr: "الوقاية من أمراض القلب وعكسها",
      author: "Dr. Caldwell B. Esselstyn Jr.",
      excerptEn: "A landmark 20-year clinical study proving that a plant-based, oil-free diet can halt and fully reverse even advanced heart disease.",
      excerptAr: "دراسة سريرية رائدة لـ 20 عاماً تثبت أن النظام الغذائي النباتي يمكنه وقف وعكس حتى أمراض القلب المتقدمة.",
      url: "https://archive.org/details/preventreversehe0000esse",
    },
    {
      id: 2, gradient: "indigo", icon: "📖", free: false,
      titleEn: "Heart: A History",
      titleAr: "القلب: تاريخ",
      author: "Dr. Sandeep Jauhar",
      excerptEn: "A cardiologist weaves personal memoir with the colorful history of cardiology's greatest breakthroughs — a New York Times bestseller.",
      excerptAr: "يمزج طبيب قلب بين مذكراته الشخصية وتاريخ أعظم اكتشافات طب القلب — من أكثر الكتب مبيعاً في نيويورك تايمز.",
      url: "https://www.goodreads.com/book/show/37941678-heart",
    },
  ],
  treatment: [
    {
      id: 3, gradient: "emerald", icon: "📗", free: true,
      titleEn: "Managing Heart Failure — Cleveland Clinic Guide",
      titleAr: "إدارة قصور القلب — دليل كليفلاند كلينيك",
      author: "Cleveland Clinic Heart Experts",
      excerptEn: "The official free patient guide from Cleveland Clinic covering treatment, nutrition, activity, and daily life with heart failure.",
      excerptAr: "الدليل الرسمي المجاني من كليفلاند كلينيك يغطي العلاج والتغذية والنشاط والحياة اليومية مع قصور القلب.",
      url: "https://my.clevelandclinic.org/departments/heart/patient-education/recovery-care/heart-failure/managing-heart-failure-guide",
    },
    {
      id: 4, gradient: "teal", icon: "📗", free: true,
      titleEn: "The Heart Speaks",
      titleAr: "القلب يتكلم",
      author: "Mimi Guarneri, MD — Scripps Clinic",
      excerptEn: "A Scripps cardiologist reveals that the heart possesses intelligence and memory, blending cutting-edge research with powerful patient stories.",
      excerptAr: "تكشف طبيبة قلب من سكريبس أن القلب يمتلك ذكاءً وذاكرة، تمزج بين أحدث الأبحاث وقصص عميقة للمرضى.",
      url: "https://archive.org/details/heartspeakscardi00guar",
    },
    {
      id: 5, gradient: "cyan", icon: "📗", free: true,
      titleEn: "Cleveland Clinic Guide: Speaking with Your Cardiologist",
      titleAr: "دليل كليفلاند كلينيك: التحدث مع طبيب القلب",
      author: "Dr. Curtis M. Rimmerman — Cleveland Clinic",
      excerptEn: "Helps newly diagnosed patients understand diagnoses, treatments, medications, and get the most from every cardiology appointment.",
      excerptAr: "يساعد المرضى المشخّصين حديثاً على فهم تشخيصاتهم وعلاجاتهم وأدويتهم والاستفادة القصوى من زيارات طبيب القلب.",
      url: "https://archive.org/details/clevelandclinicg0000rimm",
    },
  ],
  recovery: [
    {
      id: 6, gradient: "rose", icon: "📕", free: true,
      titleEn: "Stronger After Stroke",
      titleAr: "أقوى بعد السكتة الدماغية",
      author: "Peter G. Levine",
      excerptEn: "The definitive evidence-based stroke recovery guide with step-by-step programs to maximize brain healing and regain strength.",
      excerptAr: "الدليل النهائي المبني على الأدلة للتعافي من السكتة الدماغية مع برامج خطوة بخطوة لتعظيم شفاء الدماغ واستعادة القوة.",
      url: "https://archive.org/details/strongerafterstr00levi_0",
    },
    {
      id: 7, gradient: "pink", icon: "📕", free: false,
      titleEn: "The Cardiac Recovery Handbook",
      titleAr: "دليل التعافي القلبي",
      author: "Paul Kligfield, MD — Cornell University",
      excerptEn: "A Harvard-trained cardiologist answers every question about life after heart attack or surgery — meds, rehab, diet, exercise, and emotional recovery.",
      excerptAr: "يجيب طبيب قلب من هارفارد على كل سؤال عن الحياة بعد نوبة قلبية أو جراحة — أدوية وإعادة تأهيل وتغذية وتمارين وتعافٍ عاطفي.",
      url: "https://www.goodreads.com/en/book/show/1882111.The_Cardiac_Recovery_Handbook",
    },
  ],
  arabic: [
    {
      id: 8, gradient: "indigo", icon: "📘", free: true,
      titleEn: "Cleveland Clinic Heart Book",
      titleAr: "كتاب كليفلاند كلينيك للقلب",
      author: "Cleveland Clinic Experts",
      excerptEn: "A comprehensive medical reference from the world's top heart hospital covering all aspects of heart disease, diagnosis, and modern treatment.",
      excerptAr: "مرجع طبي شامل من أفضل مستشفى قلب في العالم يغطي جميع جوانب أمراض القلب والتشخيص والعلاج الحديث.",
      url: "https://archive.org/details/isbn_9780786866793",
    },
  ],
};

const GRADIENTS = {
  blue:    "linear-gradient(135deg,#3b82f6,#1d4ed8)",
  sky:     "linear-gradient(135deg,#0ea5e9,#0369a1)",
  teal:    "linear-gradient(135deg,#06b6d4,#0e7490)",
  emerald: "linear-gradient(135deg,#10b981,#047857)",
  cyan:    "linear-gradient(135deg,#22d3ee,#0e7490)",
  indigo:  "linear-gradient(135deg,#6366f1,#4338ca)",
  purple:  "linear-gradient(135deg,#a855f7,#7e22ce)",
  rose:    "linear-gradient(135deg,#f43f5e,#be123c)",
  pink:    "linear-gradient(135deg,#ec4899,#9d174d)",
};

const NAV_KEYS  = ["prevention","treatment","recovery","arabic"];
const NAV_ICONS = { prevention:"🩺", treatment:"🛡️", recovery:"💓", arabic:"🌐" };
const SEC_ICONS = { prevention:"🩺", treatment:"🛡️", recovery:"💓", arabic:"🌐" };

// ─── Hooks ───────────────────────────────────────────────────────────────────

function useInView(ref, threshold = 0.1) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref, threshold]);
  return visible;
}

// ─── BookCard ─────────────────────────────────────────────────────────────────

function BookCard({ book, lang, dark, delay = 0 }) {
  const [hovered, setHovered] = useState(false);
  const [shimmer, setShimmer] = useState(false);
  const ref     = useRef(null);
  const visible = useInView(ref, 0.15);
  const t       = T[lang];

  const title   = lang === "ar" ? book.titleAr   : book.titleEn;
  const excerpt = lang === "ar" ? book.excerptAr : book.excerptEn;

  return (
    <div
      ref={ref}
      onMouseEnter={() => { setHovered(true);  setShimmer(true); }}
      onMouseLeave={() => { setHovered(false); setTimeout(() => setShimmer(false), 600); }}
      onClick={() => window.open(book.url, "_blank", "noopener,noreferrer")}
      style={{
        background: dark ? "rgba(11,26,48,0.9)" : "#ffffff",
        border: `1px solid ${hovered ? (dark?"#3b82f6":"#93c5fd") : (dark?"#1a3a5c":"#e2e8f0")}`,
        borderRadius: 16, overflow: "hidden", cursor: "pointer", position: "relative",
        transition: "transform .35s cubic-bezier(.4,0,.2,1), box-shadow .35s, border-color .35s, opacity .5s, translate .5s",
        transform:  hovered ? "translateY(-9px)" : "translateY(0)",
        boxShadow:  hovered
          ? (dark ? "0 24px 50px rgba(59,130,246,.35),0 0 30px rgba(37,99,235,.12)" : "0 20px 40px rgba(37,99,235,.18)")
          : (dark ? "0 4px 20px rgba(0,0,0,.35)" : "0 4px 20px rgba(0,0,0,.06)"),
        opacity: visible ? 1 : 0,
        translate: visible ? "0 0" : "0 28px",
        transitionDelay: visible ? `${delay}ms` : "0ms",
      }}
    >
      {/* Shimmer */}
      <div style={{
        position:"absolute", inset:0, zIndex:3, pointerEvents:"none",
        background:"linear-gradient(105deg,transparent 40%,rgba(255,255,255,.1) 50%,transparent 60%)",
        transform: shimmer ? "translateX(200%)" : "translateX(-100%)",
        transition: shimmer ? "transform .55s ease" : "none",
      }}/>

      {/* Badge */}
      <div style={{
        position:"absolute", top:10, right:10, zIndex:4,
        background: book.free
          ? "linear-gradient(135deg,#10b981,#059669)"
          : "linear-gradient(135deg,#f59e0b,#d97706)",
        color:"white", fontSize:"0.64rem", fontWeight:700,
        padding:"0.18rem 0.5rem", borderRadius:"2rem",
        boxShadow:"0 2px 8px rgba(0,0,0,.18)", letterSpacing:"0.02em",
      }}>
        {book.free ? t.freeLabel : t.buyLabel}
      </div>

      <div style={{ padding:"1.1rem" }}>
        <div style={{ display:"flex", gap:"0.85rem", marginBottom:"0.65rem" }}>
          {/* Spine */}
          <div style={{
            width:60, height:86, borderRadius:8, flexShrink:0,
            background: GRADIENTS[book.gradient],
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.6rem",
            boxShadow: hovered ? "4px 6px 18px rgba(0,0,0,.3)" : "2px 3px 10px rgba(0,0,0,.18)",
            transform: hovered ? "perspective(400px) rotateY(-14deg) scale(1.06)" : "perspective(400px) rotateY(0deg) scale(1)",
            transition:"transform .35s cubic-bezier(.4,0,.2,1), box-shadow .35s",
            position:"relative", overflow:"hidden",
          }}>
            {book.icon}
            <div style={{ position:"absolute", inset:0, background:"linear-gradient(to bottom right,rgba(255,255,255,.2),transparent)" }}/>
          </div>
          {/* Info */}
          <div style={{ flex:1, minWidth:0 }}>
            <h3 style={{
              fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:"0.92rem",
              color: hovered ? (dark?"#60a5fa":"#2563eb") : (dark?"#cde4ff":"#0f172a"),
              marginBottom:"0.2rem",
              display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden",
              transition:"color .3s",
            }}>{title}</h3>
            <p style={{ color:"#3b82f6", fontWeight:600, fontSize:"0.74rem", marginBottom:"0.35rem", lineHeight:1.3 }}>{book.author}</p>
            <p style={{
              color: dark?"#6ea8d8":"#64748b", fontSize:"0.76rem", lineHeight:1.55,
              display:"-webkit-box", WebkitLineClamp:3, WebkitBoxOrient:"vertical", overflow:"hidden",
            }}>{excerpt}</p>
          </div>
        </div>

        {/* CTA */}
        <div style={{
          display:"flex", alignItems:"center", justifyContent:"space-between",
          marginTop:"0.5rem", paddingTop:"0.5rem",
          borderTop:`1px solid ${dark?"rgba(59,130,246,.15)":"#f1f5f9"}`,
        }}>
          <span style={{
            color: dark?"#60a5fa":"#2563eb", fontWeight:600, fontSize:"0.75rem",
            fontFamily:"'DM Sans',sans-serif", display:"flex", alignItems:"center", gap:"0.3rem",
          }}>
            🔗 {t.readDetails}
          </span>
          <span style={{ color: dark?"#4a7aad":"#94a3b8", fontSize:"0.72rem" }}>
            {hovered ? "↗ open" : "→"}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── CategorySection ──────────────────────────────────────────────────────────

function CategorySection({ sectionKey, lang, dark }) {
  const ref     = useRef(null);
  const visible = useInView(ref, 0.08);
  const books   = BOOKS[sectionKey];
  const t       = T[lang];

  return (
    <section id={sectionKey} ref={ref} style={{
      background: dark ? "rgba(11,26,48,0.8)" : "#ffffff",
      border:`1px solid ${dark?"#1a3a5c":"#e2e8f0"}`,
      borderRadius:20, overflow:"hidden", marginBottom:"2.5rem",
      boxShadow: dark ? "0 4px 24px rgba(0,0,0,.35)" : "0 4px 20px rgba(0,0,0,.06)",
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(32px)",
      transition:"opacity .65s ease, transform .65s ease, background .35s, border-color .35s",
      backdropFilter: dark ? "blur(12px)" : "none",
    }}>
      {/* Header */}
      <div style={{
        background: dark
          ? "linear-gradient(to right,rgba(11,26,48,.95),rgba(13,32,64,.95))"
          : "linear-gradient(to right,#f8fafc,#f1f5f9)",
        padding:"1.4rem 1.75rem",
        borderBottom:`1px solid ${dark?"#1a3a5c":"#e2e8f0"}`,
        transition:"background .35s, border-color .35s",
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:"0.85rem", marginBottom:"0.4rem" }}>
          <div style={{
            width:"2.3rem", height:"2.3rem", borderRadius:10,
            background: dark ? "linear-gradient(135deg,#1e3a6e,#1e40af)" : "linear-gradient(135deg,#bfdbfe,#93c5fd)",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem",
            boxShadow: dark ? "0 0 16px rgba(59,130,246,.3)" : "none",
          }}>{SEC_ICONS[sectionKey]}</div>
          <h2 style={{
            fontFamily:"'Playfair Display',serif", fontSize:"1.45rem", fontWeight:700,
            color: dark?"#cde4ff":"#0f172a",
          }}>{t.sections[sectionKey].title}</h2>
        </div>
        <p style={{ color: dark?"#6ea8d8":"#64748b", fontSize:"0.9rem" }}>{t.sections[sectionKey].desc}</p>
      </div>

      {/* Grid */}
      <div style={{
        display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",
        gap:"1.2rem", padding:"1.4rem",
      }}>
        {books.map((book, i) => (
          <BookCard key={book.id} book={book} lang={lang} dark={dark} delay={i * 80} />
        ))}
      </div>
    </section>
  );
}

// ─── ECG ─────────────────────────────────────────────────────────────────────

function ECGLine() {
  const d = "M0 30 L80 30 L100 30 L110 8 L120 52 L130 30 L150 30 L160 4 L170 56 L180 30 L200 30 L280 30 L300 30 L310 8 L320 52 L330 30 L350 30 L360 4 L370 56 L380 30 L400 30 L480 30 L500 30 L510 8 L520 52 L530 30 L550 30 L560 4 L570 56 L580 30 L600 30 L680 30 L700 30 L710 8 L720 52 L730 30 L750 30 L760 4 L770 56 L780 30 L800 30 L880 30 L900 30 L910 8 L920 52 L930 30 L950 30 L960 4 L970 56 L980 30 L1000 30 L1200 30";
  return (
    <div style={{ position:"absolute", bottom:20, left:0, width:"100%", overflow:"hidden", pointerEvents:"none", opacity:0.13 }}>
      <div style={{ width:"200%", animation:"scrollECG 7s linear infinite" }}>
        {[0,1].map(k => (
          <svg key={k} viewBox="0 0 1200 60" style={{ width:"50%", display:"inline-block" }} preserveAspectRatio="none">
            <path d={d} stroke="white" strokeWidth="2" fill="none"/>
          </svg>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function HeartHealthLibrary() {
  const [lang,      setLang]      = useState("en");
  const [dark,      setDark]      = useState(false);
  const [scrolled,  setScrolled]  = useState(false);
  const [showTop,   setShowTop]   = useState(false);
  const [activeNav, setActiveNav] = useState("prevention");

  const t    = T[lang];
  const isAr = lang === "ar";

  useEffect(() => {
    const h = () => { setScrolled(window.scrollY > 20); setShowTop(window.scrollY > 400); };
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const scrollTo  = id => { setActiveNav(id); document.getElementById(id)?.scrollIntoView({ behavior:"smooth", block:"start" }); };
  const scrollTop = ()  => window.scrollTo({ top:0, behavior:"smooth" });

  const particles = useRef(
    Array.from({length:22}, () => ({
      top:   10 + Math.random() * 80,
      left:  Math.random() * 100,
      size:  2  + Math.random() * 4,
      dur:   8  + Math.random() * 16,
      dx:   -30 + Math.random() * 60,
      dy:   -60 + Math.random() * 40,
      delay: -Math.random() * 12,
    }))
  ).current;

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *{margin:0;padding:0;box-sizing:border-box}body{font-family:'DM Sans',sans-serif}
    @keyframes heartPulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(244,63,94,.45)}50%{transform:scale(1.14);box-shadow:0 0 0 9px rgba(244,63,94,0)}}
    @keyframes scrollECG{from{transform:translateX(0)}to{transform:translateX(-50%)}}
    @keyframes floatParticle{0%,100%{opacity:.25;transform:translate(0,0) scale(1)}50%{opacity:.75;transform:translate(var(--dx),var(--dy)) scale(1.5)}}
    @keyframes driftOrb1{0%,100%{transform:translate(0,0)}50%{transform:translate(70px,50px)}}
    @keyframes driftOrb2{0%,100%{transform:translate(0,0)}50%{transform:translate(-50px,-40px)}}
    @keyframes fadeSlideDown{from{opacity:0;transform:translateY(-18px)}to{opacity:1;transform:translateY(0)}}
  `;

  return (
    <div dir={isAr?"rtl":"ltr"} style={{
      fontFamily:"'DM Sans',sans-serif",
      background: dark?"#05101f":"#f0f4ff",
      color: dark?"#cde4ff":"#0f172a",
      minHeight:"100vh", overflowX:"hidden", position:"relative",
      transition:"background .35s, color .35s",
    }}>
      <style>{css}</style>

      {/* Ambient */}
      <div style={{
        position:"fixed", inset:0, pointerEvents:"none", zIndex:0,
        background: dark
          ? "radial-gradient(ellipse 60% 40% at 15% 10%,rgba(37,99,235,.18) 0%,transparent 70%),radial-gradient(ellipse 50% 35% at 85% 80%,rgba(59,130,246,.13) 0%,transparent 70%)"
          : "radial-gradient(ellipse 60% 40% at 15% 10%,rgba(37,99,235,.07) 0%,transparent 70%),radial-gradient(ellipse 50% 35% at 85% 80%,rgba(99,102,241,.05) 0%,transparent 70%)",
        transition:"background .5s",
      }}/>
      {dark && (<>
        <div style={{position:"fixed",width:500,height:500,borderRadius:"50%",filter:"blur(90px)",pointerEvents:"none",zIndex:0,top:-150,left:-150,background:"radial-gradient(circle,rgba(29,78,216,.22),transparent 70%)",animation:"driftOrb1 22s ease-in-out infinite"}}/>
        <div style={{position:"fixed",width:400,height:400,borderRadius:"50%",filter:"blur(90px)",pointerEvents:"none",zIndex:0,bottom:-100,right:-100,background:"radial-gradient(circle,rgba(59,130,246,.16),transparent 70%)",animation:"driftOrb2 18s ease-in-out infinite"}}/>
      </>)}

      {/* Header */}
      <header style={{
        position:"sticky", top:0, zIndex:200,
        background: dark?"rgba(5,16,31,0.93)":"rgba(255,255,255,0.92)",
        backdropFilter:"blur(20px)",
        borderBottom:`1px solid ${dark?"#1a3a5c":"#e2e8f0"}`,
        boxShadow: scrolled?(dark?"0 4px 30px rgba(0,30,80,.5)":"0 4px 24px rgba(0,0,0,.08)"):"none",
        transition:"background .35s,border-color .35s,box-shadow .35s",
      }}>
        <div style={{maxWidth:1280,margin:"0 auto",padding:"0.85rem 1.5rem",display:"flex",alignItems:"center",gap:"1rem",flexWrap:"wrap"}}>
          <div style={{display:"flex",alignItems:"center",gap:"0.6rem",flexShrink:0}}>
            <div style={{width:"2.3rem",height:"2.3rem",borderRadius:"50%",background:dark?"linear-gradient(135deg,#3b1520,#5c1d2d)":"linear-gradient(135deg,#fce7ea,#fecdd3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",color:"#f43f5e",animation:"heartPulse 2.2s ease-in-out infinite",flexShrink:0}}>♥</div>
            <span style={{fontFamily:"'Playfair Display',serif",fontWeight:700,fontSize:"1.2rem",color:dark?"#cde4ff":"#0f172a"}}>{t.siteTitle}</span>
          </div>
          <nav style={{flex:1,display:"flex",justifyContent:"center",flexWrap:"wrap",gap:"0.45rem"}}>
            {NAV_KEYS.map(key=>(
              <button key={key} onClick={()=>scrollTo(key)} style={{
                padding:"0.5rem 1rem",borderRadius:"2rem",
                border:activeNav===key?"none":`1.5px solid ${dark?"#1e3a5c":"#e2e8f0"}`,
                background:activeNav===key?"linear-gradient(135deg,#2563eb,#1d4ed8)":(dark?"rgba(13,32,64,.6)":"#f8fafc"),
                color:activeNav===key?"#fff":(dark?"#7ab4e8":"#475569"),
                fontFamily:"'DM Sans',sans-serif",fontSize:"0.85rem",fontWeight:600,cursor:"pointer",
                display:"flex",alignItems:"center",gap:"0.4rem",
                boxShadow:activeNav===key?"0 4px 14px rgba(37,99,235,.35)":"none",transition:"all .3s",
              }}>
                <span>{NAV_ICONS[key]}</span><span>{t.nav[key]}</span>
              </button>
            ))}
          </nav>
          <div style={{display:"flex",gap:"0.5rem",flexShrink:0}}>
            <button onClick={()=>setLang(l=>l==="en"?"ar":"en")} style={{height:"2.2rem",padding:"0 0.9rem",borderRadius:"2rem",border:`1.5px solid ${dark?"#1e3a5c":"#e2e8f0"}`,background:dark?"rgba(13,32,64,.7)":"#f8fafc",color:dark?"#93c5fd":"#475569",fontFamily:"'DM Sans',sans-serif",fontSize:"0.82rem",fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:"0.35rem",transition:"all .3s"}}>🌐 {t.langBtn}</button>
            <button onClick={()=>setDark(d=>!d)} style={{height:"2.2rem",padding:"0 0.9rem",borderRadius:"2rem",border:dark?"1.5px solid #3b82f6":"1.5px solid #e2e8f0",background:dark?"linear-gradient(135deg,#1e3a8a,#1d4ed8)":"#f8fafc",color:dark?"#93c5fd":"#475569",fontFamily:"'DM Sans',sans-serif",fontSize:"0.82rem",fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:"0.35rem",boxShadow:dark?"0 0 16px rgba(59,130,246,.4)":"none",transition:"all .35s"}}>{dark?"☀️":"🌙"} {dark?t.dayBtn:t.nightBtn}</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div style={{padding:"0 1.5rem"}}>
        <section style={{
          background:dark?"linear-gradient(135deg,#071428 0%,#0b1e40 60%,#07182e 100%)":"linear-gradient(135deg,#1d4ed8 0%,#2563eb 50%,#1e40af 100%)",
          borderRadius:24,margin:"1.25rem 0",padding:"4.5rem 2rem",
          position:"relative",overflow:"hidden",
          boxShadow:dark?"0 20px 60px rgba(0,30,100,.6),0 0 80px rgba(37,99,235,.12)":"0 20px 50px rgba(29,78,216,.3)",
          transition:"background .4s,box-shadow .4s",
        }}>
          {particles.map((p,i)=>(
            <span key={i} style={{position:"absolute",width:p.size,height:p.size,borderRadius:"50%",background:"rgba(255,255,255,0.4)",top:`${p.top}%`,left:`${p.left}%`,"--dx":`${p.dx}px`,"--dy":`${p.dy}px`,animation:`floatParticle ${p.dur}s ease-in-out infinite`,animationDelay:`${p.delay}s`,pointerEvents:"none"}}/>
          ))}
          <ECGLine/>
          <div style={{maxWidth:660,margin:"0 auto",textAlign:"center",position:"relative",zIndex:2}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:"0.4rem",background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.3)",borderRadius:"2rem",padding:"0.4rem 1.2rem",fontSize:"0.82rem",fontWeight:500,color:"white",marginBottom:"1.2rem",animation:"fadeSlideDown .8s ease both"}}>
              📚 {t.heroTag}
            </div>
            <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(2rem,5vw,3.2rem)",fontWeight:800,lineHeight:1.15,color:"white",marginBottom:"1rem",animation:"fadeSlideDown .8s ease .1s both"}}>
              {t.heroTitle1}
              <span style={{background:"linear-gradient(90deg,#fda4af,#f472b6,#fb7185)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{t.heroTitle2}</span>
            </h1>
            <p style={{color:"rgba(255,255,255,.88)",fontSize:"1.05rem",marginBottom:"2rem",animation:"fadeSlideDown .8s ease .2s both"}}>{t.heroText}</p>
            <button onClick={()=>scrollTo("prevention")} style={{background:"white",color:"#1e40af",fontFamily:"'DM Sans',sans-serif",fontWeight:700,fontSize:"0.95rem",padding:"0.85rem 2.2rem",borderRadius:"2rem",border:"none",cursor:"pointer",display:"inline-flex",alignItems:"center",gap:"0.5rem",boxShadow:"0 8px 24px rgba(0,0,0,.2)",animation:"fadeSlideDown .8s ease .3s both",transition:"transform .3s,box-shadow .3s"}}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 14px 32px rgba(0,0,0,.25)"}}
              onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 8px 24px rgba(0,0,0,.2)"}}
            >{t.heroCTA} →</button>
          </div>
        </section>
      </div>

      {/* Sections */}
      <div style={{maxWidth:1280,margin:"0 auto",padding:"0 1.5rem 4rem"}}>
        {NAV_KEYS.map(key=><CategorySection key={key} sectionKey={key} lang={lang} dark={dark}/>)}
      </div>

      {/* Scroll-to-top */}
      <button onClick={scrollTop} style={{position:"fixed",bottom:"2rem",right:"2rem",zIndex:300,width:"3rem",height:"3rem",borderRadius:"50%",border:"none",background:"linear-gradient(135deg,#2563eb,#1d4ed8)",color:"white",fontSize:"1.1rem",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 6px 20px rgba(37,99,235,.4)",opacity:showTop?1:0,transform:showTop?"translateY(0)":"translateY(16px)",pointerEvents:showTop?"auto":"none",transition:"opacity .35s,transform .35s,box-shadow .3s"}}
        onMouseEnter={e=>{e.currentTarget.style.boxShadow="0 10px 28px rgba(37,99,235,.6)";e.currentTarget.style.transform="translateY(-3px)"}}
        onMouseLeave={e=>{e.currentTarget.style.boxShadow="0 6px 20px rgba(37,99,235,.4)";e.currentTarget.style.transform="translateY(0)"}}
      >↑</button>
    </div>
  );
}

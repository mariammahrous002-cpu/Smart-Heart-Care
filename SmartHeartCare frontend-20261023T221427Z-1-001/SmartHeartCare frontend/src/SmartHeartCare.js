import { Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

/* ─── TRANSLATIONS ──────────────────────────────────────────────────────── */
const T = {
  siteName:      { en: "Smart Heart Care",                    ar: "الرعاية الذكية للقلب" },
  tagline:       { en: "Your Heart Health Is Our Priority",   ar: "صحة قلبك أولويتنا" },
  home:          { en: "Home",                                ar: "الرئيسية" },
  tipsNav:       { en: "Health Tips",                         ar: "نصائح صحية" },
  login:         { en: "Sign In",                             ar: "تسجيل الدخول" },
  translate:     { en: "العربية",                              ar: "English" },
  badge:         { en: "AI-Powered Medical Care",             ar: "رعاية طبية ذكية" },
  heroTitle:     { en: "Smart Care for a Stronger Heart",     ar: "رعاية ذكية لقلب أقوى" },
  heroText:      { en: "We provide you with the best medical tips and AI-powered guidance to maintain your heart health. Your heart is the engine of your life — we help you keep it strong, smart, and full of life.", ar: "نقدم لك أفضل النصائح والإرشادات الذكية للحفاظ على صحة قلبك. قلبك هو محرك حياتك، ونحن هنا لنساعدك في الحفاظ عليه قويًا ونابضًا بالحياة." },
  ctaBtn:        { en: "Start Your Health Journey",           ar: "ابدأ رحلتك الصحية" },
  learnMore:     { en: "Learn More",                          ar: "اعرف أكثر" },
  statsTitle:    { en: "Trusted by Thousands",                ar: "يثق بنا الآلاف" },
  statUsers:     { en: "Active Users",                        ar: "مستخدم نشط" },
  statTips:      { en: "Health Tips",                         ar: "نصيحة صحية" },
  statDoctors:   { en: "Expert Doctors",                      ar: "طبيب متخصص" },
  statSuccess:   { en: "Success Rate",                        ar: "معدل النجاح" },
  feat1t:        { en: "20+ Health Tips",                     ar: "نصيحة صحية 20+" },
  feat1d:        { en: "Reliable medical tips to improve your heart health", ar: "نصائح طبية موثوقة" },
  feat2t:        { en: "Quick Results",                       ar: "نتائج سريعة" },
  feat2d:        { en: "Tangible results in a short time",    ar: "نتائج ملموسة بوقت قصير" },
  feat3t:        { en: "AI-Powered",                          ar: "مدعوم بالذكاء الاصطناعي" },
  feat3d:        { en: "Smart recommendations tailored to you", ar: "توصيات ذكية مخصصة لك" },
  feat4t:        { en: "Science-Based",                       ar: "علمية موثوقة" },
  feat4d:        { en: "All tips based on clinical studies",  ar: "مبنية على دراسات سريرية" },
  servicesTitle: { en: "What We Offer",                       ar: "ما يقدمه الموقع" },
  servicesSub:   { en: "A comprehensive AI-powered platform providing everything you need for optimal heart health", ar: "منصة شاملة توفر لك كل ما تحتاجه للعناية بصحة قلبك" },
  tipsTitle:     { en: "Golden Tips for Heart Health",        ar: "نصائح ذهبية لصحة القلب" },
  tipsSub:       { en: "Scientifically proven advice to maintain a healthy heart and a better life", ar: "نصيحة علمية مثبتة تساعدك على الحفاظ على قلب صحي" },
  footerAbout:   { en: "Smart Heart Care is your AI-powered companion for a healthier heart and a better life.", ar: "الرعاية الذكية للقلب هي رفيقك الذكي لقلب أكثر صحة وحياة أفضل." },
  quickLinks:    { en: "Quick Links",                         ar: "روابط سريعة" },
  followUs:      { en: "Follow Us",                           ar: "تابعنا" },
  newsletter:    { en: "Stay Updated",                        ar: "ابقَ على اطلاع" },
  newsletterSub: { en: "Get heart health tips in your inbox", ar: "احصل على نصائح صحية في بريدك" },
  emailPlaceholder:{ en: "Your email address",                ar: "بريدك الإلكتروني" },
  subscribe:     { en: "Subscribe",                           ar: "اشترك" },
  loginAlert:    { en: "Redirecting you to the login page.",  ar: "تم إرسالك إلى صفحة تسجيل الدخول." },
  copyright:     { en: "© 2025 Smart Heart Care. All rights reserved.", ar: "© 2025 الرعاية الذكية للقلب. جميع الحقوق محفوظة." },
};

const SERVICES = [
  { icon:"❤️‍🔥", color:"#0ea5e9", gradient:"linear-gradient(135deg,#0ea5e9,#0284c7)", en:{ title:"Cardiac Exercise Programs", desc:"Exercise programs specifically designed to strengthen the heart muscle and improve blood circulation." }, ar:{ title:"تمارين رياضية للقلب", desc:"برامج تمارين رياضية مصممة خصيصاً لتقوية عضلة القلب وتحسين الدورة الدموية." }},
  { icon:"⏰",  color:"#14b8a6", gradient:"linear-gradient(135deg,#14b8a6,#0f766e)", en:{ title:"Medication Reminder", desc:"A smart alert system that reminds you of your medication times to ensure treatment adherence." }, ar:{ title:"منبه للتذكرة بالأدوية", desc:"نظام تنبهات ذكي يذكرك بمواعيد تناول أدويتك لضمان الالتزام بالعلاج." }},
  { icon:"🗄️",  color:"#0284c7", gradient:"linear-gradient(135deg,#0284c7,#38bdf8)", en:{ title:"Complete Disease Database", desc:"A comprehensive database on heart diseases, their symptoms, treatment methods and prevention strategies." }, ar:{ title:"قاعدة بيانات الأمراض", desc:"قاعدة بيانات شاملة عن أمراض القلب وأعراضها وطرق العلاج والوقاية." }},
  { icon:"🩸",  color:"#dc2626", gradient:"linear-gradient(135deg,#dc2626,#ef4444)", en:{ title:"Find a Blood Donor", desc:"A platform to quickly and easily find blood donors in emergency situations." }, ar:{ title:"يمكنك أن تجد متبرع بالدم", desc:"منصة للبحث عن متبرعين بالدم في حالات الطوارئ بسرعة وسهولة." }},
  { icon:"🫀",  color:"#dc2626", gradient:"linear-gradient(135deg,#dc2626,#ef4444)", en:{ title:"Donate Blood & Save Lives", desc:"Register as a donor and contribute to saving lives by donating blood through our platform." }, ar:{ title:"يمكنك التبرع بالدم أيضاً", desc:"سجل كمتبرع وساهم في إنقاذ حياة الآخرين من خلال التبرع بالدم." }},
  { icon:"🥗",  color:"#14b8a6", gradient:"linear-gradient(135deg,#14b8a6,#0f766e)", en:{ title:"Personalized Nutrition Guide", desc:"A custom AI diet system tailored to your health condition to help improve your heart health." }, ar:{ title:"يخبرك بالطعام المناسب لك", desc:"نظام غذائي مخصص يتناسب مع حالتك الصحية ويساعدك على تحسين صحة قلبك." }},
  { icon:"👨‍⚕️", color:"#0284c7", gradient:"linear-gradient(135deg,#0284c7,#38bdf8)", en:{ title:"Top Cardiologist Network", desc:"Direct access to elite specialized cardiologists for professional medical consultations." }, ar:{ title:"تواصل مع أفضل دكاتره القلب", desc:"تواصل مباشر مع نخبة من أطباء القلب المتخصصين للحصول على استشارات طبية." }},
  { icon:"🤖", color:"#0ea5e9", gradient:"linear-gradient(135deg,#0ea5e9,#14b8a6)", en:{ title:"Cardiology Chatbot", desc:"AI cardiology support for heart-health guidance and ECG image analysis." }, ar:{ title:"مساعد القلب الذكي", desc:"دعم ذكي متخصص في القلب للإرشاد الصحي وتحليل صور رسم القلب." }},
  { icon:"🚑", color:"#dc2626", gradient:"linear-gradient(135deg,#ef4444,#b91c1c)", en:{ title:"Emergency Ambulance", desc:"Fast emergency access concept for ambulance support when urgent care is needed." }, ar:{ title:"الإسعاف الطارئ", desc:"ميزة وصول سريع للطوارئ وخدمات الإسعاف عند الحاجة العاجلة." }},
  { icon:"💻",  color:"#0284c7", gradient:"linear-gradient(135deg,#0284c7,#14b8a6)", en:{ title:"Book a Doctor Online", desc:"Easily book a cardiologist appointment online from the comfort of your home." }, ar:{ title:"حجز دكتور أونلاين", desc:"احجز موعدك مع طبيب القلب عبر الإنترنت بكل سهولة ويسر من منزلك." }},
  { icon:"📚",  color:"#0284c7", gradient:"linear-gradient(135deg,#0284c7,#14b8a6)", en:{ title:"Medical Knowledge Hub", desc:"Get reliable, continuously updated medical information to maintain your heart health." }, ar:{ title:"معلومات طبية للحفاظ على القلب", desc:"احصل على معلومات طبية موثوقة ومحدثة باستمرار لمساعدتك في الحفاظ على صحة قلبك." }},
];

const TIPS = [
  { icon:"🏃", color:"#0ea5e9", en:{ title:"Exercise Regularly", desc:"30 minutes of physical activity daily helps lower blood pressure and improve circulation." }, ar:{ title:"ممارسة الرياضة بانتظام", desc:"ممارسة 30 دقيقة من النشاط البدني يوميًا تساعد على خفض ضغط الدم." }},
  { icon:"🧂", color:"#9b59b6", en:{ title:"Reduce Salt Intake", desc:"Excess salt raises blood pressure. Try not to exceed 5g (one teaspoon) daily." }, ar:{ title:"التقليل من الملح في الطعام", desc:"زيادة الملح ترفع ضغط الدم وتُجهد القلب. حاول ألا تتجاوز 5 غرام يوميًا." }},
  { icon:"🥑", color:"#14b8a6", en:{ title:"Eat Healthy Fats", desc:"Replace saturated fats with olive oil, nuts, and fatty fish to protect arteries and reduce bad cholesterol." }, ar:{ title:"تناول دهون صحية", desc:"استبدل الدهون المشبعة بدهون صحية مثل زيت الزيتون والمكسرات." }},
  { icon:"🚭", color:"#e74c3c", en:{ title:"Quit Smoking Completely", desc:"Smoking reduces blood oxygen and increases artery blockage risk. Quitting immediately improves heart health." }, ar:{ title:"الامتناع عن التدخين تمامًا", desc:"التدخين يقلل من كمية الأكسجين في الدم ويزيد خطر انسداد الشرايين." }},
  { icon:"🍬", color:"#0f766e", en:{ title:"Regulate Blood Sugar", desc:"High blood sugar damages heart arteries over time. Reduce sweets, bread, and processed foods." }, ar:{ title:"تنظيم مستوى السكر في الدم", desc:"ارتفاع السكر يضر شرايين القلب. حاول تقليل الحلويات والأطعمة المصنعة." }},
  { icon:"📊", color:"#9b59b6", en:{ title:"Monitor Blood Pressure & Cholesterol", desc:"Check every 6–12 months to detect problems early and reduce risk of clots." }, ar:{ title:"مراقبة ضغط الدم والكوليسترول", desc:"الفحص كل 6-12 شهر يساعد على اكتشاف أي مشكلة مبكرًا." }},
  { icon:"⚖️", color:"#0ea5e9", en:{ title:"Maintain a Healthy Weight", desc:"Excess weight strains your heart. Even losing 5–10% of body weight noticeably improves heart health." }, ar:{ title:"الحفاظ على وزن صحي", desc:"زيادة الوزن تُجبر القلب على مجهود أكبر. فقدان 5-10% من الوزن يحسن صحة القلب." }},
  { icon:"😴", color:"#0f766e", en:{ title:"Sleep 7–8 Hours Nightly", desc:"Poor sleep raises stress hormones, increasing the risk of high blood pressure and heart disease." }, ar:{ title:"النوم الجيد 7-8 ساعات", desc:"قلة النوم ترفع هرمونات التوتر وتزيد خطر الضغط المرتفع وأمراض القلب." }},
  { icon:"🧘", color:"#9b59b6", en:{ title:"Reduce Stress & Anxiety", desc:"Chronic stress raises blood pressure. Try meditation, time management, and breathing exercises." }, ar:{ title:"تقليل التوتر والضغط النفسي", desc:"التوتر المزمن يرفع ضغط الدم. جرب التأمل وتمارين التنفس." }},
  { icon:"🥤", color:"#14b8a6", en:{ title:"Cut Sugary & Energy Drinks", desc:"These drinks contain high sugar and caffeine that strain your heart and raise blood pressure." }, ar:{ title:"تقليل المشروبات الغازية والطاقة", desc:"هذه المشروبات تحتوي على سكر عالي وكافيين يجهد القلب." }},
  { icon:"💧", color:"#e74c3c", en:{ title:"Stay Well Hydrated", desc:"Your body needs water to keep blood flowing easily to the heart. Drink 8–10 glasses daily." }, ar:{ title:"شرب الماء بكميات كافية", desc:"الجسم يحتاج الماء للمحافظة على سهولة تدفق الدم ووصوله للقلب." }},
  { icon:"🥦", color:"#0ea5e9", en:{ title:"Eat More Vegetables & Fruits", desc:"Rich in antioxidants and fiber, they help with weight loss and reduce bad cholesterol." }, ar:{ title:"تناول المزيد من الخضروات والفواكه", desc:"تحتوي على مضادات أكسدة وألياف تساعد على خسارة الوزن وتقليل الكوليسترول." }},
  { icon:"🦷", color:"#0f766e", en:{ title:"Care for Your Oral Health", desc:"Gum disease allows bacteria into the bloodstream, causing arterial inflammation affecting the heart." }, ar:{ title:"الاهتمام بصحة الفم والأسنان", desc:"التهاب اللثة يؤثر على القلب لأن البكتيريا يمكن أن تنتقل للدم." }},
  { icon:"🐟", color:"#e74c3c", en:{ title:"Eat Fish Twice a Week", desc:"Fish rich in omega-3 reduce inflammation, improve arterial health, and decrease clot risk." }, ar:{ title:"تناول الأسماك مرتين أسبوعياً", desc:"الأسماك الغنية بالأوميغا-3 تقلل الالتهابات وتحسن صحة الشرايين." }},
  { icon:"🚶", color:"#0ea5e9", en:{ title:"Avoid Prolonged Sitting", desc:"Sitting 6+ hours daily weakens the heart. Get up and move every 45 minutes." }, ar:{ title:"تجنب الجلوس لفترات طويلة", desc:"الجلوس لأكثر من 6 ساعات يوميًا يضعف عضلة القلب. انهض كل 45 دقيقة." }},
];

const STATS = [
  { icon:"👥", val:50000, suffix:"+", key:"statUsers"   },
  { icon:"💡", val:200,   suffix:"+", key:"statTips"    },
  { icon:"🩺", val:120,   suffix:"+", key:"statDoctors" },
  { icon:"🏆", val:98,    suffix:"%", key:"statSuccess" },
];

const SOCIALS = [
  { en:"Facebook",  ar:"فيسبوك",   icon:"fab fa-facebook-f",  color:"#1877f2" },
  { en:"Twitter",   ar:"تويتر",    icon:"fab fa-twitter",     color:"#1da1f2" },
  { en:"Instagram", ar:"إنستغرام", icon:"fab fa-instagram",   color:"#e1306c" },
  { en:"YouTube",   ar:"يوتيوب",   icon:"fab fa-youtube",     color:"#ff0000" },
];

const NAV_LINKS = [
  { en:"Home", ar:"الرئيسية", icon:"fas fa-home", page:"home" },
  { en:"Health Tips", ar:"نصائح صحية", icon:"fas fa-lightbulb", page:"tips" },
  { en:"Blood", ar:"الدم", icon:"fas fa-tint", page:"blood" },
  { en:"Doctor", ar:"الطبيب", icon:"fas fa-user-md", page:"doctor" },
  { en:"Food", ar:"الغذاء", icon:"fas fa-apple-alt", page:"food" },
  { en:"Exercise", ar:"التمارين", icon:"fas fa-running", page:"ex" },
  { en:"Book", ar:"المعرفة", icon:"fas fa-book-medical", page:"book" },
  { en:"Alarm", ar:"المنبّه", icon:"fas fa-bell", page:"alarm" },
];

const tr = (obj, lang) => (obj[lang] ?? obj.en);

/* ─── COUNTER HOOK ── */
function useCounter(target, started) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    let cur = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      cur += step;
      if (cur >= target) { setVal(target); clearInterval(timer); }
      else setVal(cur);
    }, 22);
    return () => clearInterval(timer);
  }, [started, target]);
  return val;
}

/* ─── SCROLL REVEAL HOOK ── */
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("revealed"); io.unobserve(e.target); } }),
      { threshold: 0.1 }
    );
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  });
}

/* ─── SVG ILLUSTRATIONS ── */

/* Animated ECG / heart monitor graphic */
function HeartMonitorSVG() {
  return (
    <svg viewBox="0 0 320 80" style={{width:"100%",height:80,overflow:"visible"}}>
      <defs>
        <linearGradient id="ecgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0"/>
          <stop offset="30%" stopColor="#0ea5e9" stopOpacity="1"/>
          <stop offset="70%" stopColor="#14b8a6" stopOpacity="1"/>
          <stop offset="100%" stopColor="#14b8a6" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polyline fill="none" stroke="url(#ecgGrad)" strokeWidth="2.5" strokeLinecap="round"
        points="0,40 30,40 45,40 55,15 62,65 70,15 78,65 85,40 110,40 125,40 135,15 143,65 151,15 159,65 165,40 195,40 210,40 218,15 226,65 234,15 242,65 248,40 280,40 295,40 305,15 312,65 318,40 320,40"
        style={{strokeDasharray:700,strokeDashoffset:700,animation:"ecgAnimate 3s ease-in-out infinite"}}
      />
    </svg>
  );
}

/* ─── GLOWING HERO HEART (replaces old illustration) ── */
function GlowingHeroHeart() {
  return (
    <div style={{
      position:"relative",
      width:360,height:360,
      flexShrink:0,
      display:"flex",alignItems:"center",justifyContent:"center",
    }}>
      {/* Deep dark background panel */}
      <div style={{
        position:"absolute",inset:0,
        borderRadius:"28px",
        background:"linear-gradient(135deg,#0a1628 0%,#0d1f3c 50%,#071220 100%)",
        boxShadow:"0 30px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.05)",
        overflow:"hidden",
      }}>
        {/* Scanning line */}
        <div style={{
          position:"absolute",top:0,left:0,right:0,height:2,
          background:"linear-gradient(90deg,transparent,rgba(14,165,233,0.8),transparent)",
          animation:"scanLine 3s ease-in-out infinite",
        }}/>
        {/* Grid dots */}
        {[...Array(24)].map((_,i)=>(
          <div key={i} style={{
            position:"absolute",
            left:`${(i%6)*20+5}%`,top:`${Math.floor(i/6)*25+5}%`,
            width:2,height:2,borderRadius:"50%",
            background:"rgba(14,165,233,0.15)",
          }}/>
        ))}
      </div>

      {/* Outer ambient glow */}
      <div style={{
        position:"absolute",
        width:320,height:320,
        borderRadius:"50%",
        background:"radial-gradient(circle,rgba(236,72,153,0.22) 0%,rgba(255,61,109,0.1) 40%,transparent 70%)",
        animation:"pulseGlow 2.2s ease-in-out infinite",
      }}/>

      {/* Horizontal scanning line across heart */}
      <div style={{
        position:"absolute",
        left:"15%",right:"15%",top:"50%",
        height:2,
        background:"linear-gradient(90deg,transparent,rgba(96,165,250,0.9),rgba(96,165,250,0.9),transparent)",
        boxShadow:"0 0 12px rgba(96,165,250,0.8)",
        zIndex:10,
      }}/>

      {/* Corner brackets */}
      {[
        {top:"14%",left:"14%",borderTop:"2px solid rgba(96,165,250,0.7)",borderLeft:"2px solid rgba(96,165,250,0.7)"},
        {top:"14%",right:"14%",borderTop:"2px solid rgba(96,165,250,0.7)",borderRight:"2px solid rgba(96,165,250,0.7)"},
        {bottom:"14%",left:"14%",borderBottom:"2px solid rgba(96,165,250,0.7)",borderLeft:"2px solid rgba(96,165,250,0.7)"},
        {bottom:"14%",right:"14%",borderBottom:"2px solid rgba(96,165,250,0.7)",borderRight:"2px solid rgba(96,165,250,0.7)"},
      ].map((s,i)=>(
        <div key={i} style={{position:"absolute",width:20,height:20,...s,zIndex:12}}/>
      ))}

      {/* Pulse rings emanating */}
      {[0,0.7,1.4].map((d,i)=>(
        <div key={i} style={{
          position:"absolute",
          width:140,height:140,
          borderRadius:"50%",
          border:"1.5px solid rgba(236,72,153,0.45)",
          animation:"pulseRing 2.8s ease-out infinite",
          animationDelay:`${d}s`,
          zIndex:4,
        }}/>
      ))}

      {/* Main SVG heart — neon pink/magenta gradient */}
      <svg viewBox="0 0 100 90" style={{
        width:200,height:200,
        position:"relative",zIndex:5,
        animation:"heartBeat 1.3s ease-in-out infinite",
        filter:"drop-shadow(0 0 18px rgba(236,72,153,0.9)) drop-shadow(0 0 36px rgba(255,61,109,0.6)) drop-shadow(0 0 60px rgba(255,61,109,0.3))",
      }}>
        <defs>
          <linearGradient id="neonHGrad" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#fb7185"/>
            <stop offset="45%" stopColor="#ec4899"/>
            <stop offset="100%" stopColor="#be185d"/>
          </linearGradient>
          <linearGradient id="neonHLight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fda4af" stopOpacity="0.7"/>
            <stop offset="100%" stopColor="#f9a8d4" stopOpacity="0.1"/>
          </linearGradient>
          <filter id="neonGlow">
            <feGaussianBlur stdDeviation="1.5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        {/* Shadow layer */}
        <path fill="rgba(120,0,40,0.45)" transform="translate(2,5)"
          d="M50 80 C50 80 8 50 8 26 C8 12 18 4 28 4 C36 4 43 9 50 17 C57 9 64 4 72 4 C82 4 92 12 92 26 C92 50 50 80 50 80Z"/>
        {/* Main heart */}
        <path fill="url(#neonHGrad)" filter="url(#neonGlow)"
          d="M50 78 C50 78 8 50 8 26 C8 12 18 4 28 4 C36 4 43 9 50 17 C57 9 64 4 72 4 C82 4 92 12 92 26 C92 50 50 78 50 78Z"/>
        {/* Highlight shimmer */}
        <path fill="url(#neonHLight)"
          d="M28 10 C22 10 16 16 16 24 C16 28 18 32 20 36 C24 24 30 16 38 12 C35 10 32 10 28 10Z"/>
        {/* ECG pulse inside */}
        <g transform="translate(18,40) scale(0.64,0.55)">
          <polyline fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="3.5" strokeLinecap="round"
            points="0,15 12,15 20,4 27,26 34,4 41,26 48,15 70,15 78,4 85,26 92,4 99,26 106,15 110,15"
            style={{strokeDasharray:320,strokeDashoffset:320,animation:"ecgAnimate 2.2s ease-in-out 0.3s infinite"}}
          />
        </g>
      </svg>

      {/* Floating vitals chips */}
      {[
        {label:"72 BPM",icon:"💓",top:"8%",left:"-2%",delay:"0s",color:"#f43f5e"},
        {label:"98% O₂",icon:"💨",top:"10%",right:"-2%",delay:"0.5s",color:"#60a5fa"},
        {label:"120/80",icon:"🩺",bottom:"12%",left:"-4%",delay:"1s",color:"#34d399"},
        {label:"Healthy",icon:"✅",bottom:"9%",right:"-2%",delay:"1.5s",color:"#fbbf24"},
      ].map(({label,icon,top,left,right,bottom,delay,color},i)=>(
        <div key={i} style={{
          position:"absolute",top,left,right,bottom,
          background:"rgba(6,15,35,0.92)",
          border:`1px solid ${color}55`,
          borderRadius:10,padding:"5px 11px",
          display:"flex",alignItems:"center",gap:5,
          fontSize:"0.72rem",fontWeight:700,color,
          boxShadow:`0 2px 12px ${color}25, inset 0 1px 0 rgba(255,255,255,0.04)`,
          animation:"floatBubble 3.5s ease-in-out infinite",
          animationDelay:delay,
          zIndex:15,whiteSpace:"nowrap",
        }}>
          <span style={{fontSize:"0.85rem"}}>{icon}</span>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

/* DNA helix decorative graphic */
function DNAHelix() {
  const points1 = Array.from({length:12},(_,i)=>({x:10+i*25,y:30+Math.sin(i*0.9)*22}));
  const points2 = Array.from({length:12},(_,i)=>({x:10+i*25,y:30-Math.sin(i*0.9)*22}));
  return (
    <svg viewBox="0 0 310 60" style={{width:"100%",height:60,opacity:0.35}}>
      <defs>
        <linearGradient id="dna1" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#0ea5e9" stopOpacity="0"/><stop offset="50%" stopColor="#0ea5e9"/><stop offset="100%" stopColor="#0ea5e9" stopOpacity="0"/></linearGradient>
        <linearGradient id="dna2" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#0ea5e9" stopOpacity="0"/><stop offset="50%" stopColor="#0ea5e9"/><stop offset="100%" stopColor="#0ea5e9" stopOpacity="0"/></linearGradient>
      </defs>
      <polyline fill="none" stroke="url(#dna1)" strokeWidth="2" points={points1.map(p=>`${p.x},${p.y}`).join(" ")}/>
      <polyline fill="none" stroke="url(#dna2)" strokeWidth="2" points={points2.map(p=>`${p.x},${p.y}`).join(" ")}/>
      {points1.map((p,i)=>(
        <line key={i} x1={p.x} y1={p.y} x2={points2[i].x} y2={points2[i].y} stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
      ))}
      {points1.map((p,i)=><circle key={`a${i}`} cx={p.x} cy={p.y} r="3" fill="#0ea5e9" opacity="0.8"/>)}
      {points2.map((p,i)=><circle key={`b${i}`} cx={p.x} cy={p.y} r="3" fill="#0ea5e9" opacity="0.8"/>)}
    </svg>
  );
}

/* Anatomical heart cross-section illustration */
function AnatomyHeart({ size=120 }) {
  return (
    <svg viewBox="0 0 120 110" width={size} height={size} style={{filter:"drop-shadow(0 4px 16px rgba(14,165,233,0.4))"}}>
      <defs>
        <linearGradient id="aHeart" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c0392b"/><stop offset="100%" stopColor="#e74c3c"/>
        </linearGradient>
        <linearGradient id="aLight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e74c3c"/><stop offset="100%" stopColor="#ff8a80"/>
        </linearGradient>
      </defs>
      {/* Main body */}
      <path fill="url(#aHeart)" d="M60 100 C60 100 15 68 15 38 C15 20 28 10 40 10 C48 10 55 14 60 22 C65 14 72 10 80 10 C92 10 105 20 105 38 C105 68 60 100 60 100Z"/>
      {/* Left ventricle */}
      <path fill="url(#aLight)" opacity="0.7" d="M40 30 C36 32 34 38 35 46 C36 54 40 60 45 64 C50 68 54 70 57 68 L57 28 C52 26 46 27 40 30Z"/>
      {/* Right ventricle */}
      <path fill="rgba(180,30,30,0.5)" d="M63 28 L63 68 C66 70 70 68 75 64 C80 60 84 54 85 46 C86 38 84 32 80 30 C74 27 68 26 63 28Z"/>
      {/* Aorta */}
      <path fill="none" stroke="#c0392b" strokeWidth="5" strokeLinecap="round" d="M55 10 C55 4 58 2 62 2 C68 2 72 6 72 14"/>
      {/* Pulmonary */}
      <path fill="none" stroke="#e74c3c" strokeWidth="3.5" strokeLinecap="round" d="M48 12 C44 6 40 4 36 6"/>
      {/* Veins left */}
      <path fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" d="M25 30 C18 26 14 20 16 12"/>
      <path fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" d="M22 42 C12 40 8 34 10 26"/>
      {/* Highlight */}
      <path fill="rgba(255,255,255,0.15)" d="M40 14 C34 16 28 22 26 30 C28 22 34 14 42 12Z"/>
      {/* Valve dots */}
      {[[57,40],[63,40],[57,55],[63,55]].map(([x,y],i)=>(
        <circle key={i} cx={x} cy={y} r="2.5" fill="rgba(255,255,255,0.6)"/>
      ))}
    </svg>
  );
}

/* Circular health score ring */
function HealthScoreRing({ score=87, size=140, dark }) {
  const r = 54, circ = 2*Math.PI*r;
  const offset = circ - (score/100)*circ;
  return (
    <div style={{position:"relative",width:size,height:size,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <svg viewBox="0 0 120 120" width={size} height={size} style={{transform:"rotate(-90deg)"}}>
        <circle cx="60" cy="60" r={r} fill="none" stroke={dark?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.08)"} strokeWidth="10"/>
        <circle cx="60" cy="60" r={r} fill="none" stroke="url(#scoreGrad)" strokeWidth="10"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{transition:"stroke-dashoffset 1.5s ease",filter:"drop-shadow(0 0 6px rgba(14,165,233,0.6))"}}/>
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0ea5e9"/><stop offset="100%" stopColor="#14b8a6"/>
          </linearGradient>
        </defs>
      </svg>
      <div style={{position:"absolute",textAlign:"center"}}>
        <div style={{fontFamily:"'Sora',sans-serif",fontWeight:800,fontSize:"1.8rem",color:"#0ea5e9",lineHeight:1}}>{score}</div>
        <div style={{fontSize:"0.65rem",fontWeight:600,color:dark?"rgba(255,255,255,0.5)":"rgba(0,0,0,0.4)",marginTop:2}}>HEALTH SCORE</div>
      </div>
    </div>
  );
}

/* Waveform bar chart */
function WaveformBars({ dark }) {
  const heights = [40,60,45,80,55,70,48,90,62,75,50,85,58,72,44,68];
  return (
    <div style={{display:"flex",alignItems:"flex-end",gap:3,height:90,padding:"0 8px"}}>
      {heights.map((h,i)=>(
        <div key={i} style={{
          flex:1, height:h, borderRadius:"4px 4px 0 0",
          background:`linear-gradient(to top, #0ea5e9, #14b8a6)`,
          opacity:0.7+((i%3)*0.1),
          animation:"barPulse 1.8s ease-in-out infinite",
          animationDelay:`${i*0.1}s`,
          transform:"scaleY(1)",
          transformOrigin:"bottom",
        }}/>
      ))}
    </div>
  );
}

/* Stats Card */
function StatCard({ icon, val, suffix, label, started, dark }) {
  const count = useCounter(val, started);
  return (
    <div className="stat-card reveal" style={{textAlign:"center",padding:"2rem 1rem",borderRadius:22,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",backdropFilter:"blur(10px)",transition:"all .4s",cursor:"default"}}>
      <div style={{fontSize:"2.2rem",marginBottom:"0.6rem"}}>{icon}</div>
      <div style={{fontFamily:"'Sora',sans-serif",fontSize:"2.6rem",fontWeight:800,color:"#fff",marginBottom:"0.25rem",lineHeight:1}}>
        {count.toLocaleString()}{suffix}
      </div>
      <div style={{fontSize:"0.88rem",color:"rgba(255,255,255,0.6)"}}>{label}</div>
    </div>
  );
}

/* Service / Tip Card */
function Card({ icon, gradient, title, desc, delay=0, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div className={`card reveal${onClick ? " card-clickable" : ""}`} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined} style={{animationDelay:`${delay}ms`}}
      onClick={onClick} onKeyDown={(e)=>{ if(onClick && (e.key==="Enter" || e.key===" ")) { e.preventDefault(); onClick(); } }}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:"0.5rem"}}>
        <div style={{width:56,height:56,borderRadius:16,background:gradient,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.6rem",boxShadow:hov?"0 8px 24px rgba(0,0,0,0.25)":"0 4px 12px rgba(0,0,0,0.15)",transition:"all .3s",transform:hov?"scale(1.1) rotate(-4deg)":"scale(1)"}}>
          {icon}
        </div>
        <div style={{width:32,height:32,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.75rem",border:"1px solid rgba(14,165,233,0.18)",transition:"all .3s",background:hov?"#0ea5e9":"rgba(14,165,233,0.08)",color:hov?"#fff":"#0ea5e9"}}>→</div>
      </div>
      <h3 style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:"1rem",color:"var(--fg)",marginBottom:"0.4rem"}}>{title}</h3>
      <p style={{fontSize:"0.85rem",color:"var(--fg2)",lineHeight:1.7,flex:1}}>{desc}</p>
      <div style={{display:"flex",gap:5,marginTop:"0.5rem"}}>
        {[0,1,2].map(i=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:"var(--accent)",opacity:i===0?0.8:0.3}}/>)}
      </div>
    </div>
  );
}

/* ─── HERO VISUAL PANEL ── */
// eslint-disable-next-line no-unused-vars
function HeroVisualPanel({ dark }) {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:16,flexShrink:0,width:340,position:"relative"}}>
      {/* Main card */}
      <div style={{background:dark?"rgba(6,20,40,0.9)":"rgba(255,255,255,0.95)",borderRadius:24,padding:"24px",border:`1px solid rgba(14,165,233,0.2)`,boxShadow:dark?"0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(14,165,233,0.1)":"0 20px 60px rgba(0,0,0,0.12)",backdropFilter:"blur(20px)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
          <div>
            <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:"0.8rem",color:"var(--fg2)",marginBottom:4}}>Heart Health Dashboard</div>
            <div style={{fontFamily:"'Sora',sans-serif",fontWeight:800,fontSize:"1.1rem",color:"var(--fg)"}}>Today's Report</div>
          </div>
          <AnatomyHeart size={70} />
        </div>
        <HeartMonitorSVG />
        <div style={{display:"flex",gap:12,marginTop:12}}>
          <HealthScoreRing score={87} size={100} dark={dark}/>
          <div style={{flex:1}}>
            <WaveformBars dark={dark}/>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
              {["Mon","Tue","Wed","Thu","Fri","Sat","Sun","↑","↓","—","↑","↓","—","↑","↓","—"].slice(0,8).map((d,i)=>(
                <div key={i} style={{fontSize:"0.6rem",color:"var(--fg2)",textAlign:"center"}}>{d}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom stats row */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        {[{label:"Heart Rate",val:"72 BPM",icon:"💓",color:"#0ea5e9"},{label:"Blood Pressure",val:"120/80",icon:"🩺",color:"#0ea5e9"},{label:"O₂ Saturation",val:"98%",icon:"💨",color:"#14b8a6"},{label:"Steps Today",val:"8,432",icon:"👟",color:"#0f766e"}].map(({label,val,icon,color},i)=>(
          <div key={i} style={{background:dark?"rgba(6,20,40,0.85)":"rgba(255,255,255,0.9)",borderRadius:16,padding:"14px",border:`1px solid ${color}22`,boxShadow:`0 4px 16px ${color}15`,backdropFilter:"blur(10px)",animation:"floatBubble 3.5s ease-in-out infinite",animationDelay:`${i*0.3}s`}}>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
              <span style={{fontSize:"1.1rem"}}>{icon}</span>
              <span style={{fontSize:"0.7rem",color:"var(--fg2)",fontWeight:600}}>{label}</span>
            </div>
            <div style={{fontFamily:"'Sora',sans-serif",fontWeight:800,fontSize:"1rem",color}}>{val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── COMING SOON PAGE ─────────────────────────────────────────────────────── */
const PAGE_INFO = {
  blood:       {icon:"fas fa-tint",         emoji:"🩸", color:"#ef4444", en:"Blood",       ar:"الدم",        enDesc:"Track blood donations, find donors and manage your blood health.",                arDesc:"تتبع التبرع بالدم والعثور على المتبرعين وإدارة صحة دمك."},
  doctor:      {icon:"fas fa-user-md",      emoji:"👨‍⚕️", color:"#0ea5e9", en:"Doctor",      ar:"الطبيب",      enDesc:"Connect with specialist cardiologists and book appointments online.",             arDesc:"تواصل مع أطباء القلب المتخصصين واحجز مواعيدك عبر الإنترنت."},
  food:        {icon:"fas fa-apple-alt",    emoji:"🥗", color:"#22c55e", en:"Food",        ar:"الغذاء",      enDesc:"Personalized nutrition plans tailored to your heart health condition.",            arDesc:"خطط غذائية مخصصة مصممة خصيصاً لصحة قلبك."},
  ex:          {icon:"fas fa-running",      emoji:"🏃", color:"#f97316", en:"Exercise",    ar:"التمارين",    enDesc:"Guided cardiac exercise programs to strengthen your heart muscle.",                arDesc:"برامج تمارين قلبية موجهة لتقوية عضلة القلب."},
  book:        {icon:"fas fa-book-medical", emoji:"📚", color:"#8b5cf6", en:"Book",        ar:"المعرفة",     enDesc:"A comprehensive medical knowledge hub — diseases, treatments and prevention.",     arDesc:"مركز شامل للمعرفة الطبية — الأمراض والعلاجات والوقاية."},
  alarm:       {icon:"fas fa-bell",         emoji:"⏰", color:"#eab308", en:"Alarm",       ar:"المنبّه",     enDesc:"Smart medication reminders and health check-up alerts tailored to your schedule.",  arDesc:"تنبيهات ذكية للأدوية والفحوصات الصحية تتناسب مع جدولك."},
  diagnostics: {icon:"fas fa-stethoscope",  emoji:"🩺", color:"#06b6d4", en:"Diagnostics", ar:"التشخيص",     enDesc:"AI-powered cardiac diagnostics — analyse symptoms, ECG readings and health metrics.", arDesc:"تشخيص قلبي بالذكاء الاصطناعي — تحليل الأعراض وقراءات تخطيط القلب والمقاييس الصحية."},
};

function ComingSoonPage({ page, lang, go }) {
  const info = PAGE_INFO[page] || {emoji:"🔧",color:"#0ea5e9",en:page,ar:page,enDesc:"",arDesc:""};
  const isAr = lang==="ar";
  return (
    <section style={{
      minHeight:"72vh",
      display:"flex",flexDirection:"column",
      alignItems:"center",justifyContent:"center",
      padding:"4rem 2rem",textAlign:"center",
      position:"relative",zIndex:2,
    }}>
      {/* Large animated icon */}
      <div style={{
        width:120,height:120,borderRadius:"50%",
        background:`radial-gradient(circle,${info.color}22,${info.color}08)`,
        border:`2px solid ${info.color}40`,
        display:"flex",alignItems:"center",justifyContent:"center",
        fontSize:"3rem",marginBottom:"2rem",
        boxShadow:`0 0 40px ${info.color}25`,
        animation:"floatBubble 3s ease-in-out infinite",
      }}>
        {info.emoji}
      </div>

      {/* Title */}
      <h1 style={{
        fontFamily:"'Sora',sans-serif",fontWeight:800,
        fontSize:"2.8rem",
        background:`linear-gradient(135deg,${info.color},${info.color}99)`,
        WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",
        marginBottom:"0.75rem",
      }}>
        {isAr ? info.ar : info.en}
      </h1>

      {/* Animated construction bar */}
      <div style={{
        width:160,height:4,borderRadius:4,
        background:`linear-gradient(90deg,${info.color},${info.color}55)`,
        margin:"0 auto 1.5rem",
        boxShadow:`0 0 12px ${info.color}50`,
        animation:"scanLine 2s ease-in-out infinite",
      }}/>

      <p style={{
        fontSize:"1.05rem",color:"var(--fg2)",lineHeight:1.8,
        maxWidth:480,marginBottom:"2.5rem",
      }}>
        {isAr ? info.arDesc : info.enDesc}
      </p>

      <div style={{
        display:"inline-flex",alignItems:"center",gap:"0.6rem",
        padding:"0.55rem 1.4rem",borderRadius:24,
        background:`${info.color}15`,border:`1.5px solid ${info.color}35`,
        color:info.color,fontWeight:700,fontSize:"0.85rem",
        marginBottom:"2.5rem",
      }}>
        <span style={{animation:"badgePulse 1.5s ease-in-out infinite",display:"inline-block",width:8,height:8,borderRadius:"50%",background:info.color}}/>
        {isAr ? "قريباً" : "Coming Soon"}
      </div>

      <button className="outline-btn" onClick={()=>go("home")}>
        ← {isAr ? "العودة للرئيسية" : "Back to Home"}
      </button>
    </section>
  );
}

/* ─── MAIN APP ─────────────────────────────────────────────────────────────── */
export default function App() {
  const [dark, setDark]           = useState(true);
  const [lang, setLang]           = useState("en");
  const [page, setPage]           = useState("home");
  const [scrollY, setScrollY]     = useState(0);
  const [statsStarted, setStats]  = useState(false);
  const glowRef  = useRef(null);
  const statsRef = useRef(null);
  const isRtl = lang === "ar";

  useScrollReveal();

  useEffect(() => {
    const fn = e => { if (glowRef.current) { glowRef.current.style.left = e.clientX+"px"; glowRef.current.style.top = e.clientY+"px"; }};
    window.addEventListener("mousemove", fn);
    return () => window.removeEventListener("mousemove", fn);
  }, []);

  useEffect(() => {
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    if (!statsRef.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStats(true); }, { threshold: 0.3 });
    io.observe(statsRef.current);
    return () => io.disconnect();
  }, [page]);

  const go = p => { setPage(p); window.scrollTo({top:0,behavior:"smooth"}); };

  return (
    <>
      <style>{CSS}</style>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"/>

      <div className={`app${dark?" dark":""}`} dir={isRtl?"rtl":"ltr"}>

        {/* Background blobs */}
        <div className="bg-blob b1"/><div className="bg-blob b2"/><div className="bg-blob b3"/>
        {/* Extra dark-mode blobs */}
        {dark && <><div className="bg-blob b4"/><div className="bg-blob b5"/></>}

        {/* Cursor glow */}
        <div ref={glowRef} className="cursor-glow"/>

        {/* Floating particles */}
        {[...Array(20)].map((_,i)=>(
          <div key={i} className="bg-particle" style={{left:`${(i*37+13)%100}%`,top:`${(i*53+7)%100}%`,width:`${4+(i%5)*2}px`,height:`${4+(i%5)*2}px`,animationDelay:`${(i*0.7)%5}s`,animationDuration:`${6+(i%4)*2}s`}}/>
        ))}

        {/* ── HEADER ── */}
        <header className={scrollY>20?"scrolled":""}>
          <div className="logo" onClick={()=>go("home")}>
            <div className="logo-icon-wrap">
              <span style={{fontSize:"1.7rem",animation:"heartBeat 1.4s ease-in-out infinite",zIndex:1,position:"relative"}}>❤️</span>
              <div className="logo-pulse-ring"/>
            </div>
            <div>
              <div className="logo-name"><span className="logo-smart">Smart</span> Heart Care</div>
              <div className="logo-tag">{tr(T.tagline,lang)}</div>
            </div>
          </div>

          <nav className="nav">
            <button className={`nav-btn${page==="home"?" active":""}`} onClick={()=>go("home")}>
              <i className="fas fa-home"/> {tr(T.home,lang)}
            </button>
            <button className={`nav-btn${page==="tips"?" active":""}`} onClick={()=>go("tips")}>
              <i className="fas fa-lightbulb"/> {tr(T.tipsNav,lang)}
            </button>

            {/* More pages dropdown */}
            <div className="nav-more-wrap">
              <button className={`nav-btn nav-more-btn${["blood","doctor","food","ex","book","alarm","diagnostics"].includes(page)?" active":""}`}>
                <i className="fas fa-th"/> {lang==="ar"?"المزيد":"More"} <i className="fas fa-chevron-down" style={{fontSize:"0.65rem",marginLeft:2}}/>
              </button>
             <div className="nav-dropdown">

  <Link to="/blood" className="dropdown-item">
    <span className="dropdown-icon"><i className="fas fa-tint" style={{color:"#ef4444"}}/></span>
    <span>{lang==="ar" ? "الدم" : "Blood"}</span>
  </Link>

  <Link to="/NeedBlood" className="dropdown-item">
    <span className="dropdown-icon"><i className="fas fa-hand-holding-medical" style={{color:"#dc2626"}}/></span>
    <span>{lang==="ar" ? "احتياج الدم" : "Need Blood"}</span>
  </Link>

  <Link to="/Doctors" className="dropdown-item">
    <span className="dropdown-icon"><i className="fas fa-user-md" style={{color:"#0ea5e9"}}/></span>
    <span>{lang==="ar" ? "الطبيب" : "Doctor"}</span>
  </Link>

  <Link to="/food" className="dropdown-item">
    <span className="dropdown-icon"><i className="fas fa-apple-alt" style={{color:"#22c55e"}}/></span>
    <span>{lang==="ar" ? "الغذاء" : "Food"}</span>
  </Link>

  <Link to="/Exercises" className="dropdown-item">
    <span className="dropdown-icon"><i className="fas fa-running" style={{color:"#f97316"}}/></span>
    <span>{lang==="ar" ? "التمارين" : "Exercise"}</span>
  </Link>

  <Link to="/Liberarys" className="dropdown-item">
    <span className="dropdown-icon"><i className="fas fa-book-medical" style={{color:"#8b5cf6"}}/></span>
    <span>{lang==="ar" ? "المعرفة" : "Book"}</span>
  </Link>

  <Link to="/Reminder" className="dropdown-item">
    <span className="dropdown-icon"><i className="fas fa-bell" style={{color:"#eab308"}}/></span>
    <span>{lang==="ar" ? "المنبّه" : "Alarm"}</span>
  </Link>

  <Link to="/diagnostics" className="dropdown-item">
    <span className="dropdown-icon"><i className="fas fa-stethoscope" style={{color:"#06b6d4"}}/></span>
    <span>{lang==="ar" ? "التشخيص" : "Diagnostics"}</span>
  </Link>


</div>
            </div>

            <button className="btn btn-lang" onClick={()=>setLang(lang==="en"?"ar":"en")}>
              <i className="fas fa-language"/> {tr(T.translate,lang)}
            </button>

            {/* Day / Night toggle icon */}
            <button className="icon-action-btn theme-icon-btn" onClick={()=>setDark(!dark)} title={dark?(lang==="ar"?"الوضع النهاري":"Light mode"):(lang==="ar"?"الوضع الليلي":"Dark mode")}>
              <span className={`theme-icon-inner${dark?"":" light-mode"}`}>
                {dark ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5"/>
                    <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                  </svg>
                )}
              </span>
            </button>
            {/* Profile icon — link it yourself */}
           <Link to="/register" className="icon-action-btn profile-icon-btn">
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
    <path d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z"/>
  </svg>
</Link>

 
          </nav>
        </header>

        <main>
          {page==="home" ? (<>

            {/* ── HERO ── */}
            <section className="hero">
              <div className="hero-content">
                <div className="badge reveal">
                  <span className="badge-dot"/>
                  <span>🤖</span> {tr(T.badge,lang)}
                </div>
                <h1 className="hero-title reveal">{tr(T.heroTitle,lang)}</h1>

                {/* DNA helix accent */}
                <div className="reveal" style={{margin:"1rem 0"}}>
                  <DNAHelix/>
                </div>

                <p className="hero-text reveal">{tr(T.heroText,lang)}</p>
                <div className="hero-btns reveal">
                  <button className="cta-btn">
                    ❤️ {tr(T.ctaBtn,lang)} →
                  </button>
                  <button className="outline-btn" onClick={()=>go("tips")}>
                    ▶ {tr(T.learnMore,lang)}
                  </button>
                </div>
                <div className="trust-row reveal">
                  {[{icon:"🛡️",label:{en:"HIPAA Secure",ar:"آمن طبياً"}},{icon:"🏅",label:{en:"Certified",ar:"معتمد"}},{icon:"🔒",label:{en:"Privacy First",ar:"خصوصية تامة"}}].map((b,i)=>(
                    <div key={i} className="trust-badge"><span>{b.icon}</span>{tr(b.label,lang)}</div>
                  ))}
                </div>
              </div>

              <div className="hero-image reveal">
                <GlowingHeroHeart />
              </div>
            </section>

            {/* ── FEATURES STRIP ── */}
            <section className="features">
              {[
                {icon:"💗",title:T.feat1t,desc:T.feat1d,color:"#0ea5e9",bg:"rgba(14,165,233,0.1)"},
                {icon:"⚡",title:T.feat2t,desc:T.feat2d,color:"#0f766e",bg:"rgba(243,156,18,0.1)"},
                {icon:"🤖",title:T.feat3t,desc:T.feat3d,color:"#0ea5e9",bg:"rgba(52,152,219,0.1)"},
                {icon:"🔬",title:T.feat4t,desc:T.feat4d,color:"#14b8a6",bg:"rgba(46,204,113,0.1)"},
              ].map((f,i)=>(
                <div className="feature-card reveal" key={i} style={{animationDelay:`${i*80}ms`}}>
                  <div style={{fontSize:"2.2rem",marginBottom:"0.75rem",background:f.bg,width:56,height:56,borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 0.75rem"}}>{f.icon}</div>
                  <div className="feature-title">{tr(f.title,lang)}</div>
                  <div className="feature-desc">{tr(f.desc,lang)}</div>
                </div>
              ))}
            </section>

            {/* ── STATS ── */}
            <section className="stats-section" ref={statsRef}>
              <div className="stats-bg-wave"/>
              {/* Decorative anatomy hearts */}
              <div style={{position:"absolute",opacity:0.08,top:"50%",left:"5%",transform:"translateY(-50%)"}}>
                <AnatomyHeart size={140}/>
              </div>
              <div style={{position:"absolute",opacity:0.06,top:"50%",right:"5%",transform:"translateY(-50%) scaleX(-1)"}}>
                <AnatomyHeart size={120}/>
              </div>
              <div className="stats-inner">
                <h2 className="stats-heading reveal">{tr(T.statsTitle,lang)}</h2>
                {/* ECG banner */}
                <div style={{margin:"-1rem 0 2rem",opacity:0.35}}>
                  <HeartMonitorSVG/>
                </div>
                <div className="stats-grid">
                  {STATS.map((s,i)=>(
                    <StatCard key={i} icon={s.icon} val={s.val} suffix={s.suffix} label={tr(T[s.key],lang)} started={statsStarted} dark={dark}/>
                  ))}
                </div>
              </div>
            </section>

            {/* ── SERVICES ── */}
            <section className="section">
              <div className="section-header">
                <div className="section-eyebrow reveal">⭐ {tr(T.servicesTitle,lang)}</div>
                <h2 className="section-title reveal">{tr(T.servicesTitle,lang)}</h2>
                <div className="title-bar reveal"/>
                <p className="section-sub reveal">{tr(T.servicesSub,lang)}</p>
              </div>
              <div className="grid">
                {SERVICES.map((s,i)=>(
                  <Card key={i} icon={s.icon} gradient={s.gradient} title={tr(s,lang).title} desc={tr(s,lang).desc} delay={i*55}/>
                ))}
              </div>
            </section>

          </>) : page==="tips" ? (

            /* ── TIPS PAGE ── */
            <section className="section">
              <div className="section-header">
                <div className="section-eyebrow reveal">💛 {tr(T.tipsTitle,lang)}</div>
                <h2 className="section-title reveal">{tr(T.tipsTitle,lang)}</h2>
                <div className="title-bar reveal"/>
                <p className="section-sub reveal">{tr(T.tipsSub,lang)}</p>
              </div>
              <div className="grid">
                {TIPS.map((tip,i)=>(
                  <Card key={i} icon={tip.icon} gradient={`linear-gradient(135deg,${tip.color},${tip.color}bb)`} title={tr(tip,lang).title} desc={tr(tip,lang).desc} delay={i*45}/>
                ))}
              </div>
            </section>

          ) : (
            /* ── PLACEHOLDER PAGES ── */
            <ComingSoonPage page={page} lang={lang} go={go}/>
          )}
        </main>

        {/* ── FOOTER ── */}
        <footer>
          <div className="footer-top">
            <div className="footer-col">
              <div className="footer-brand">
                <span style={{fontSize:"1.4rem",animation:"heartBeat 1.4s ease-in-out infinite"}}>❤️</span>
                <span><span className="logo-smart">Smart</span> Heart Care</span>
              </div>
              <p className="footer-about">{tr(T.footerAbout,lang)}</p>
              <div className="social-row">
                {SOCIALS.map((s,i)=>(
                  <button key={i} className="social-btn" title={tr(s,lang)} style={{"--sc":s.color}}>
                    <i className={s.icon}/>
                  </button>
                ))}
              </div>
            </div>
            <div className="footer-col">
              <h4 className="footer-title"><i className="fas fa-link"/> {tr(T.quickLinks,lang)}</h4>
              <ul className="footer-links">
                {NAV_LINKS.map((l,i)=>(<li key={i}><a href={`#${l.page}`}><i className={l.icon} style={{marginInlineEnd:8,opacity:0.6}}/>{tr(l,lang)}</a></li>))}
              </ul>
            </div>
            <div className="footer-col">
              <h4 className="footer-title"><i className="fas fa-share-alt"/> {tr(T.followUs,lang)}</h4>
              <ul className="footer-links">
                {SOCIALS.map((s,i)=>(<li key={i}><a href={`#${s.en.toLowerCase()}`}><i className={s.icon} style={{marginInlineEnd:8}}/>{tr(s,lang)}</a></li>))}
              </ul>
            </div>
            <div className="footer-col">
              <h4 className="footer-title"><i className="fas fa-envelope"/> {tr(T.newsletter,lang)}</h4>
              <p className="footer-about" style={{marginBottom:"0.9rem"}}>{tr(T.newsletterSub,lang)}</p>
              <div className="newsletter-row">
                <input className="newsletter-input" placeholder={tr(T.emailPlaceholder,lang)} type="email"/>
                <button className="newsletter-btn"><i className="fas fa-paper-plane"/></button>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>{tr(T.copyright,lang)}</span>
            <span style={{display:"flex",alignItems:"center",gap:4}}>
              Made with <span style={{color:"#0ea5e9",margin:"0 4px",animation:"heartBeat 1.3s ease-in-out infinite",fontSize:"1rem"}}>❤️</span> for a healthier world
            </span>
          </div>
        </footer>

        {/* Scroll top */}
        <button className={`scroll-top${scrollY>300?" show":""}`} onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>
          <i className="fas fa-chevron-up"/>
        </button>
        <a className="emergency-call" href="tel:123" aria-label="Call emergency ambulance 123">
          <i className="fas fa-ambulance" />
          <span>123</span>
        </a>

      </div>
    </>
  );
}

/* ─── CSS ──────────────────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600&display=swap');
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}

.app{
  --bg:#f0f4ff;--bg2:#ffffff;--fg:#0f172a;--fg2:#64748b;
  --card:#ffffff;--border:rgba(0,0,0,0.07);
  --accent:#0ea5e9;--accent2:#14b8a6;
  --glow:rgba(14,165,233,0.4);--glow-s:rgba(14,165,233,0.1);
  --shadow:0 2px 20px rgba(0,0,0,0.07);--shadow-h:0 16px 48px rgba(14,165,233,0.2);
  --muted:#e8e5de;--stats-bg:#0f172a;
  font-family:'DM Sans',sans-serif;font-size:16px;
  background:var(--bg);color:var(--fg);
  transition:background .4s,color .4s;overflow-x:hidden;min-height:100vh;position:relative;
}
.app.dark{
  --bg:#020b1e;--bg2:#031120;--fg:#dbeafe;--fg2:#7ea8cc;
  --card:#061428;--border:rgba(14,165,233,0.15);
  --glow:rgba(14,165,233,0.5);--glow-s:rgba(14,165,233,0.08);
  --shadow:0 2px 20px rgba(0,0,0,0.5);--shadow-h:0 16px 48px rgba(30,100,255,0.22);
  --muted:#091a35;--stats-bg:#030d20;
}

/* BG BLOBS */
.bg-blob{position:fixed;border-radius:50%;pointer-events:none;filter:blur(90px);z-index:0;animation:blobFloat 14s ease-in-out infinite;}
.b1{width:600px;height:600px;background:rgba(14,165,233,0.07);top:-15%;left:-12%;animation-delay:0s;}
.b2{width:500px;height:500px;background:rgba(14,165,233,0.07);bottom:5%;right:-10%;animation-delay:-5s;}
.b3{width:350px;height:350px;background:rgba(6,214,160,0.06);top:35%;left:38%;animation-delay:-10s;}
.b4{width:400px;height:400px;background:rgba(14,165,233,0.1);top:20%;right:20%;animation-delay:-3s;}
.b5{width:280px;height:280px;background:rgba(14,165,233,0.09);bottom:30%;left:10%;animation-delay:-7s;}
@keyframes blobFloat{0%,100%{transform:translate(0,0) scale(1);}33%{transform:translate(35px,-25px) scale(1.06);}66%{transform:translate(-20px,20px) scale(0.96);}}

/* PARTICLES */
.bg-particle{position:fixed;border-radius:50%;pointer-events:none;z-index:0;background:var(--accent);opacity:0.06;animation:bgParticleFloat linear infinite;}
.app.dark .bg-particle{background:#0ea5e9;opacity:0.08;}
@keyframes bgParticleFloat{0%{transform:translateY(0) rotate(0deg);}100%{transform:translateY(-100vh) rotate(360deg);}}

/* CURSOR GLOW */
.cursor-glow{position:fixed;width:450px;height:450px;background:radial-gradient(circle,var(--glow) 0%,transparent 70%);border-radius:50%;pointer-events:none;opacity:0.1;z-index:1;transform:translate(-50%,-50%);mix-blend-mode:screen;}

/* SCROLL REVEAL */
.reveal{opacity:0;transform:translateY(28px);transition:opacity .6s ease,transform .6s ease;}
.revealed{opacity:1;transform:translateY(0);}

/* HEADER */
header{background:rgba(255,255,255,0.76);backdrop-filter:blur(20px);padding:.85rem 2.5rem;display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:200;border-bottom:1px solid var(--border);transition:box-shadow .3s,background .3s;}
header.scrolled{box-shadow:0 4px 32px rgba(0,0,0,0.1);}
.app.dark header{background:rgba(6,20,40,0.84);}
.app.dark header.scrolled{box-shadow:0 4px 32px rgba(0,20,80,0.5);}

.logo{display:flex;align-items:center;gap:.8rem;cursor:pointer;flex-shrink:0;}
.logo-icon-wrap{position:relative;width:42px;height:42px;display:flex;align-items:center;justify-content:center;}
.logo-pulse-ring{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(14,165,233,0.4);animation:logoPulse 1.6s ease-out infinite;}
@keyframes logoPulse{0%{transform:scale(.8);opacity:1;}100%{transform:scale(1.7);opacity:0;}}
.logo-name{font-family:'Sora',sans-serif;font-size:1.15rem;font-weight:800;color:var(--fg);line-height:1;}
.logo-smart{color:#0ea5e9;}
.logo-tag{font-size:.7rem;color:var(--fg2);margin-top:2px;}

.nav{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;}
.nav-btn{padding:.45rem 1rem;border-radius:20px;border:none;cursor:pointer;background:transparent;color:var(--fg2);font-family:'DM Sans',sans-serif;font-size:.83rem;font-weight:600;transition:all .3s;display:flex;align-items:center;gap:.35rem;}
.nav-btn:hover,.nav-btn.active{background:var(--muted);color:var(--fg);}
.nav-btn.active{color:var(--accent);}

.btn{padding:.48rem 1.1rem;border-radius:24px;border:none;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:.83rem;font-weight:700;display:flex;align-items:center;gap:.35rem;transition:all .35s cubic-bezier(.175,.885,.32,1.275);position:relative;overflow:hidden;white-space:nowrap;}
.btn::after{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);transition:left .5s;}
.btn:hover::after{left:100%;}
.btn:hover{transform:translateY(-2px) scale(1.04);}
.btn-lang{background:linear-gradient(135deg,#0ea5e9,#0284c7);color:#fff;box-shadow:0 3px 12px rgba(14,165,233,.35);}
.btn-lang:hover{box-shadow:0 6px 20px rgba(14,165,233,.5);}
.btn-success{background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;box-shadow:0 3px 12px rgba(34,197,94,.3);}
.btn-success:hover{box-shadow:0 6px 20px rgba(34,197,94,.45);}
.theme-btn{width:38px;height:38px;border-radius:50%;background:var(--muted);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--fg);font-size:1rem;transition:all .3s;}
.theme-btn:hover{transform:scale(1.15) rotate(22deg);box-shadow:0 0 18px var(--glow);}

/* ICON ACTION BUTTONS (theme + profile) */
.icon-action-btn{width:40px;height:40px;border-radius:50%;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .35s cubic-bezier(.175,.885,.32,1.275);position:relative;overflow:hidden;text-decoration:none;flex-shrink:0;}
.icon-action-btn::before{content:'';position:absolute;inset:0;border-radius:50%;opacity:0;transition:opacity .3s;}
.icon-action-btn:hover{transform:scale(1.12);}

.theme-icon-btn{background:transparent;color:var(--fg2);}
.theme-icon-btn::before{background:var(--muted);}
.theme-icon-btn:hover::before{opacity:1;}
.theme-icon-btn:hover{color:var(--fg);}
.theme-icon-inner{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;transition:transform .5s ease,color .3s;}
.theme-icon-btn:hover .theme-icon-inner{transform:rotate(20deg);}
.theme-icon-inner.light-mode{color:#f97316;}
.app.dark .theme-icon-inner:not(.light-mode){color:#fbbf24;}

.profile-icon-btn{background:linear-gradient(135deg,rgba(14,165,233,.12),rgba(14,165,233,.12));border:1.5px solid rgba(14,165,233,.3) !important;color:var(--accent);}
.profile-icon-btn svg{position:relative;z-index:1;transition:transform .35s ease;}
.profile-icon-btn::before{background:linear-gradient(135deg,#0ea5e9,#14b8a6);}
.profile-icon-btn:hover{color:#fff;border-color:transparent !important;box-shadow:0 6px 20px rgba(14,165,233,.45);}
.profile-icon-btn:hover::before{opacity:1;}
.profile-icon-btn:hover svg{transform:scale(1.1);}

/* PROFILE BUTTON (legacy kept for compat) */
.profile-btn{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,rgba(14,165,233,.15),rgba(14,165,233,.15));border:1.5px solid rgba(14,165,233,.35);display:flex;align-items:center;justify-content:center;color:var(--accent);font-size:1.25rem;text-decoration:none;transition:all .35s cubic-bezier(.175,.885,.32,1.275);flex-shrink:0;}
.profile-btn:hover{transform:scale(1.15);background:linear-gradient(135deg,#0ea5e9,#14b8a6);color:#fff;border-color:transparent;box-shadow:0 6px 20px rgba(14,165,233,.45);}

/* HERO */
.hero{padding:4.5rem 2.5rem;display:flex;align-items:center;justify-content:space-between;gap:3rem;min-height:88vh;position:relative;z-index:2;}
.hero-content{flex:1;max-width:540px;}
.badge{background:linear-gradient(135deg,rgba(14,165,233,.1),rgba(20,184,166,.08));border:1px solid rgba(14,165,233,.25);color:var(--accent);padding:.4rem 1rem;border-radius:20px;font-size:.8rem;font-weight:700;display:inline-flex;align-items:center;gap:.45rem;margin-bottom:1.3rem;}
.badge-dot{width:7px;height:7px;background:var(--accent);border-radius:50%;animation:badgePulse 1.5s ease-in-out infinite;}
@keyframes badgePulse{0%,100%{opacity:1;transform:scale(1);}50%{opacity:.4;transform:scale(1.5);}}

.hero-title{font-family:'Sora',sans-serif;font-size:3rem;font-weight:800;line-height:1.15;margin-bottom:.6rem;background:linear-gradient(135deg,var(--fg) 50%,var(--accent));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
.hero-text{line-height:1.8;color:var(--fg2);font-size:.98rem;margin-bottom:1.8rem;}
.hero-btns{display:flex;gap:1rem;flex-wrap:wrap;margin-bottom:1.6rem;}

.cta-btn{background:linear-gradient(135deg,#0ea5e9,#14b8a6);color:#fff;padding:.88rem 2rem;border-radius:32px;font-weight:700;font-size:.95rem;font-family:'Sora',sans-serif;border:none;cursor:pointer;display:inline-flex;align-items:center;gap:.5rem;box-shadow:0 6px 26px rgba(14,165,233,.4);transition:all .4s ease;position:relative;overflow:hidden;}
.cta-btn::after{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent);transition:left .5s;}
.cta-btn:hover::after{left:100%;}
.cta-btn:hover{transform:translateY(-4px) scale(1.04);box-shadow:0 14px 40px rgba(14,165,233,.56);}

.outline-btn{background:transparent;color:var(--fg);padding:.85rem 1.8rem;border-radius:32px;font-weight:600;font-size:.92rem;font-family:'DM Sans',sans-serif;border:2px solid var(--border);cursor:pointer;display:inline-flex;align-items:center;gap:.5rem;transition:all .3s;}
.outline-btn:hover{border-color:var(--accent);color:var(--accent);background:var(--glow-s);}

.trust-row{display:flex;gap:.75rem;flex-wrap:wrap;}
.trust-badge{display:flex;align-items:center;gap:.4rem;font-size:.78rem;font-weight:600;color:var(--fg2);background:var(--muted);padding:.35rem .75rem;border-radius:12px;border:1px solid var(--border);}

.hero-image{flex-shrink:0;}

/* FEATURES STRIP */
.features{padding:0 2.5rem 3.5rem;display:flex;justify-content:center;gap:1.25rem;flex-wrap:wrap;position:relative;z-index:2;}
.feature-card{background:var(--card);padding:1.75rem 1.5rem;border-radius:22px;width:210px;text-align:center;border:1px solid var(--border);box-shadow:var(--shadow);transition:all .4s cubic-bezier(.175,.885,.32,1.275);position:relative;overflow:hidden;cursor:default;}
.feature-card::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% -20%,var(--glow-s),transparent 70%);opacity:0;transition:opacity .4s;}
.feature-card:hover::before{opacity:1;}
.feature-card:hover{transform:translateY(-10px) rotate(.5deg);box-shadow:var(--shadow-h);border-color:rgba(14,165,233,.25);}
.feature-title{font-family:'Sora',sans-serif;font-weight:700;font-size:.95rem;margin-bottom:.4rem;}
.feature-desc{font-size:.82rem;color:var(--fg2);line-height:1.65;}

/* STATS */
.stats-section{background:var(--stats-bg);padding:5rem 2.5rem;margin:0;position:relative;overflow:hidden;z-index:2;}
.stats-bg-wave{position:absolute;inset:0;background:linear-gradient(135deg,rgba(14,165,233,.08) 0%,rgba(14,165,233,.08) 100%);}
.stats-inner{position:relative;z-index:1;max-width:1100px;margin:0 auto;}
.stats-heading{font-family:'Sora',sans-serif;font-size:2rem;font-weight:800;text-align:center;margin-bottom:1rem;color:#fff;}
.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:2rem;}
.stat-card:hover{background:rgba(255,255,255,.12) !important;transform:translateY(-8px);}

/* SECTION */
.section{padding:4.5rem 2.5rem;position:relative;z-index:2;}
.section-header{text-align:center;margin-bottom:3.5rem;}
.section-eyebrow{display:inline-flex;align-items:center;gap:.5rem;background:var(--glow-s);border:1px solid rgba(14,165,233,.2);color:var(--accent);padding:.35rem .9rem;border-radius:20px;font-size:.78rem;font-weight:700;margin-bottom:.8rem;}
.section-title{font-family:'Sora',sans-serif;font-size:2.3rem;font-weight:800;color:var(--fg);margin-bottom:.5rem;}
.title-bar{width:60px;height:4px;margin:.6rem auto 1.2rem;background:linear-gradient(90deg,#0ea5e9,#14b8a6);border-radius:2px;}
.section-sub{color:var(--fg2);font-size:.97rem;max-width:600px;margin:0 auto;line-height:1.75;}

/* CARDS */
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(285px,1fr));gap:1.75rem;}
.card{background:var(--card);padding:1.7rem;border-radius:22px;border:1px solid var(--border);box-shadow:var(--shadow);display:flex;flex-direction:column;gap:.55rem;transition:all .4s cubic-bezier(.175,.885,.32,1.275);position:relative;overflow:hidden;cursor:default;}
.card-clickable{cursor:pointer;}
.card-clickable:focus{outline:3px solid rgba(14,165,233,.25);outline-offset:3px;}
.card::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 0% 110%,var(--glow-s),transparent 55%);opacity:0;transition:opacity .4s;z-index:0;}
.card:hover::before{opacity:1;}
.card>*{position:relative;z-index:1;}
.card:hover{transform:translateY(-9px) rotate(.25deg);box-shadow:var(--shadow-h);border-color:rgba(14,165,233,.28);}

/* FOOTER */
footer{background:var(--card);padding:3.5rem 2.5rem 0;border-top:1px solid var(--border);position:relative;z-index:2;}
footer::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,var(--accent),#0ea5e9,var(--accent),transparent);}
.footer-top{display:flex;justify-content:space-between;flex-wrap:wrap;gap:2.5rem;margin-bottom:2.5rem;}
.footer-col{flex:1;min-width:180px;}
.footer-brand{display:flex;align-items:center;gap:.55rem;margin-bottom:1rem;font-family:'Sora',sans-serif;font-weight:800;font-size:1.1rem;color:var(--fg);}
.footer-title{font-family:'Sora',sans-serif;font-weight:700;font-size:.95rem;margin-bottom:1rem;color:var(--fg);display:flex;align-items:center;gap:.45rem;}
.footer-title i{color:var(--accent);}
.footer-about{font-size:.85rem;color:var(--fg2);line-height:1.75;margin-bottom:1.2rem;}
.footer-links{list-style:none;}
.footer-links li{margin-bottom:.55rem;}
.footer-links a{color:var(--fg2);text-decoration:none;font-size:.86rem;transition:all .3s;display:flex;align-items:center;gap:.3rem;}
.footer-links a:hover{color:var(--accent);transform:translateX(3px);}
.app[dir="rtl"] .footer-links a:hover{transform:translateX(-3px);}
.social-row{display:flex;gap:.6rem;}
.social-btn{width:38px;height:38px;border-radius:50%;background:var(--muted);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--fg);font-size:.88rem;transition:all .35s;}
.social-btn:hover{background:var(--sc,var(--accent));color:#fff;transform:translateY(-4px) scale(1.1);box-shadow:0 6px 16px var(--glow);border-color:transparent;}
.newsletter-row{display:flex;gap:.5rem;}
.newsletter-input{flex:1;padding:.55rem .9rem;border-radius:24px;border:1px solid var(--border);background:var(--muted);color:var(--fg);font-family:'DM Sans',sans-serif;font-size:.85rem;outline:none;transition:border .3s;}
.newsletter-input:focus{border-color:var(--accent);}
.newsletter-btn{width:40px;height:40px;border-radius:50%;border:none;cursor:pointer;background:linear-gradient(135deg,#0ea5e9,#14b8a6);color:#fff;display:flex;align-items:center;justify-content:center;font-size:.9rem;transition:all .3s;box-shadow:0 4px 12px rgba(14,165,233,.35);flex-shrink:0;}
.newsletter-btn:hover{transform:scale(1.12);box-shadow:0 6px 20px rgba(14,165,233,.55);}
.footer-bottom{border-top:1px solid var(--border);padding:1.25rem 0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.75rem;font-size:.78rem;color:var(--fg2);}

/* SCROLL TOP */
.scroll-top{position:fixed;bottom:24px;right:24px;width:50px;height:50px;border-radius:50%;background:linear-gradient(135deg,#0ea5e9,#14b8a6);color:#fff;font-size:.95rem;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 24px rgba(14,165,233,.44);opacity:0;visibility:hidden;z-index:500;transition:all .4s ease;}
.scroll-top.show{opacity:1;visibility:visible;}
.scroll-top:hover{transform:translateY(-5px) scale(1.14);box-shadow:0 12px 32px rgba(14,165,233,.62);}
.emergency-call{position:fixed;right:24px;bottom:88px;z-index:520;display:flex;align-items:center;gap:.5rem;padding:.85rem 1rem;border-radius:999px;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;text-decoration:none;font-family:'Sora',sans-serif;font-weight:800;box-shadow:0 12px 32px rgba(239,68,68,.42);border:1px solid rgba(255,255,255,.28);transition:transform .25s,box-shadow .25s;}
.emergency-call:hover{transform:translateY(-4px) scale(1.04);box-shadow:0 16px 40px rgba(239,68,68,.56);}

/* PROFILE BUTTON */
.profile-btn{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,rgba(14,165,233,.15),rgba(14,165,233,.15));border:1.5px solid rgba(14,165,233,.35);display:flex;align-items:center;justify-content:center;color:var(--accent);font-size:1.25rem;text-decoration:none;transition:all .35s cubic-bezier(.175,.885,.32,1.275);flex-shrink:0;}
.profile-btn:hover{transform:scale(1.15);background:linear-gradient(135deg,#0ea5e9,#14b8a6);color:#fff;border-color:transparent;box-shadow:0 6px 20px rgba(14,165,233,.45);}

/* DROPDOWN MENU */
.nav-more-wrap{position:relative;}
.nav-more-wrap:hover .nav-dropdown,.nav-more-btn:focus + .nav-dropdown{opacity:1;visibility:visible;transform:translateY(0);}
.nav-dropdown{position:absolute;top:calc(100% + 10px);left:50%;transform:translateX(-50%) translateY(-6px);background:var(--card);border:1px solid var(--border);border-radius:18px;padding:.6rem;min-width:200px;box-shadow:0 20px 60px rgba(0,0,0,0.18),0 0 0 1px rgba(255,255,255,0.05);opacity:0;visibility:hidden;transition:all .3s cubic-bezier(.175,.885,.32,1.275);z-index:300;}
.app.dark .nav-dropdown{box-shadow:0 20px 60px rgba(0,0,20,0.6),0 0 0 1px rgba(255,255,255,0.04);}
.nav-dropdown::before{content:'';position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:12px;height:12px;background:var(--card);border-left:1px solid var(--border);border-top:1px solid var(--border);transform:translateX(-50%) rotate(45deg);}
.dropdown-item{width:100%;padding:.65rem .9rem;border-radius:12px;border:none;cursor:pointer;background:transparent;color:var(--fg);font-family:'DM Sans',sans-serif;font-size:.85rem;font-weight:600;display:flex;align-items:center;gap:.75rem;text-align:left;transition:all .25s;}
.dropdown-item:hover{background:var(--muted);color:var(--accent);}
.dropdown-item.active-item{background:var(--glow-s);color:var(--accent);}
.dropdown-icon{width:30px;height:30px;border-radius:8px;background:var(--ic,var(--accent));background:color-mix(in srgb,var(--ic,#0ea5e9) 15%,transparent);color:var(--ic,var(--accent));display:flex;align-items:center;justify-content:center;font-size:.8rem;flex-shrink:0;}
.app[dir="rtl"] .dropdown-item{text-align:right;}
.app[dir="rtl"] .nav-dropdown{left:auto;right:50%;transform:translateX(50%) translateY(-6px);}
.app[dir="rtl"] .nav-more-wrap:hover .nav-dropdown{transform:translateX(50%) translateY(0);}
.app[dir="rtl"] .nav-dropdown::before{left:auto;right:50%;transform:translateX(50%) rotate(45deg);}

/* KEYFRAMES */
@keyframes heartBeat{0%,100%{transform:scale(1);}50%{transform:scale(1.12);}}
@keyframes pulseGlow{0%,100%{transform:scale(1);opacity:.4;}50%{transform:scale(1.5);opacity:.85;}}
@keyframes pulseRing{0%{transform:scale(0);opacity:.8;}100%{transform:scale(3.5);opacity:0;}}
@keyframes orbitSpin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
@keyframes ecgAnimate{0%{stroke-dashoffset:700;opacity:0;}15%{opacity:1;}80%{opacity:1;}100%{stroke-dashoffset:0;opacity:0;}}
@keyframes floatBubble{0%,100%{transform:translateY(0);}50%{transform:translateY(-7px);}}
@keyframes barPulse{0%,100%{transform:scaleY(1);}50%{transform:scaleY(0.7);}}
@keyframes scanLine{0%,100%{opacity:0.5;transform:scaleX(0.8);}50%{opacity:1;transform:scaleX(1);}}

/* RESPONSIVE */
@media(max-width:1024px){
  .hero{flex-direction:column;padding:3rem 1.5rem;min-height:auto;text-align:center;}
  .hero-btns,.trust-row{justify-content:center;}
  .hero-image{display:flex;justify-content:center;}
}
@media(max-width:768px){
  header{padding:1rem 1.25rem;flex-direction:column;gap:.75rem;}
  .nav{width:100%;justify-content:center;gap:.4rem;}
  .hero{padding:2.5rem 1rem;}
  .hero-title{font-size:2.2rem;}
  .features{padding:0 1rem 2.5rem;}
  .feature-card{width:100%;max-width:360px;}
  .section{padding:3rem 1rem;}
  .stats-section{padding:3.5rem 1rem;}
  footer{padding:2.5rem 1.25rem 0;}
  .footer-bottom{flex-direction:column;text-align:center;}
}
`;

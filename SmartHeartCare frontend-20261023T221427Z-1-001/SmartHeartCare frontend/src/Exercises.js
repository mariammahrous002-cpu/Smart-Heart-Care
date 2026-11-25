import { useState, useEffect, useRef } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────
const exercises = [
  {
    icon: "🏃",
    difficulty: { en: "Easy – Medium", ar: "سهل – متوسط" },
    duration: "20–45 min",
    title: { en: "Running", ar: "الجري" },
    desc: {
      en: "One of the best exercises to improve heart and lung efficiency and burn fat.",
      ar: "من أفضل التمارين لتحسين كفاءة القلب والرئتين وحرق الدهون.",
    },
    benefits: {
      en: ["Effectively strengthens heart muscle","Improves lung oxygen capacity","Lowers high blood pressure","Burns high calories"],
      ar: ["يقوي عضلة القلب بفعالية","يحسن قدرة الرئتين على الأكسجين","يخفض ضغط الدم المرتفع","يحرق سعرات حرارية عالية"],
    },
    howTo: {
      en: "Start with warm-up (5 min brisk walking), then run at steady pace for 20–30 minutes, finish with cool-down. Repeat 3–5 times weekly.",
      ar: "ابدأ بإحماء (5 دقائق مشي سريع)، ثم اجرِ بوتيرة ثابتة 20–30 دقيقة، أنهِ بتبريد. كرر 3–5 مرات أسبوعياً.",
    },
    efficiency: 85, calories: "400", stars: 5, calUnit: "30 min",
    gradient: "linear-gradient(135deg,#1a6bb5,#00b4ff)",
  },
  {
    icon: "🚴",
    difficulty: { en: "Easy – Medium", ar: "سهل – متوسط" },
    duration: "30–60 min",
    title: { en: "Cycling", ar: "ركوب الدراجة" },
    desc: {
      en: "Low-impact exercise that protects joints while strengthening the cardiovascular system.",
      ar: "تمرين منخفض التأثير يحمي المفاصل ويقوي الجهاز القلبي الوعائي.",
    },
    benefits: {
      en: ["Reduces heart disease risk by 50%","Strengthens thigh and leg muscles","Improves joint flexibility","Increases muscular endurance"],
      ar: ["يقلل خطر أمراض القلب بنسبة 50%","يقوي عضلات الفخذين والساقين","يحسن مرونة المفاصل","يزيد التحمل العضلي"],
    },
    howTo: {
      en: "Adjust seat to proper height, start with light cycling (10 min), increase speed (20–40 min), finish with light cycling (10 min).",
      ar: "اضبط المقعد للارتفاع المناسب، ابدأ بدراجة خفيفة (10 دقائق)، زد السرعة (20–40 دقيقة)، أنهِ بدراجة خفيفة.",
    },
    efficiency: 80, calories: "300", stars: 4.5, calUnit: "30 min",
    gradient: "linear-gradient(135deg,#0d4a8a,#2e8bc0)",
  },
  {
    icon: "🏊",
    difficulty: { en: "Medium – Hard", ar: "متوسط – صعب" },
    duration: "30–60 min",
    title: { en: "Swimming", ar: "السباحة" },
    desc: {
      en: "Full-body exercise that works all muscles while strengthening heart and lungs.",
      ar: "تمرين للجسم كله يعمل على جميع العضلات مع تقوية القلب والرئتين.",
    },
    benefits: {
      en: ["Completely improves blood circulation","Ideal for joint patients","Burns very high calories","Strengthens lungs and increases capacity"],
      ar: ["يحسن الدورة الدموية بالكامل","مثالي لمرضى المفاصل","يحرق سعرات حرارية عالية جداً","يقوي الرئتين ويزيد طاقتهما"],
    },
    howTo: {
      en: "Warm-up (5 min light swimming), intensive swimming (20–40 min) with different styles, cool-down (5–10 min). Trainer recommended for beginners.",
      ar: "إحماء (5 دقائق سباحة خفيفة)، سباحة مكثفة (20–40 دقيقة) بأساليب مختلفة، تبريد (5–10 دقائق). يُنصح بمدرب للمبتدئين.",
    },
    efficiency: 90, calories: "500", stars: 5, calUnit: "30 min",
    gradient: "linear-gradient(135deg,#006994,#00b4d8)",
  },
  {
    icon: "🚶",
    difficulty: { en: "Easy for All", ar: "سهل للجميع" },
    duration: "30–60 min",
    title: { en: "Brisk Walking", ar: "المشي السريع" },
    desc: {
      en: "Safest exercise for beginners and seniors, but very effective for heart health.",
      ar: "أأمن تمرين للمبتدئين وكبار السن، لكنه فعّال جداً لصحة القلب.",
    },
    benefits: {
      en: ["Lowers bad cholesterol (LDL)","Raises good cholesterol (HDL)","Helps control weight and diabetes","Reduces heart attack risk by 30%"],
      ar: ["يخفض الكوليسترول الضار (LDL)","يرفع الكوليسترول الجيد (HDL)","يساعد في التحكم بالوزن والسكر","يقلل خطر النوبة القلبية بنسبة 30%"],
    },
    howTo: {
      en: "Choose comfortable shoes, walk at speed that makes you breathe deeply but still able to talk. 30–45 minutes, at least 5 days weekly.",
      ar: "اختر حذاءً مريحاً، امشِ بسرعة تجعلك تتنفس بعمق لكنك لا تزال قادراً على الكلام. 30–45 دقيقة، 5 أيام على الأقل أسبوعياً.",
    },
    efficiency: 75, calories: "200", stars: 4, calUnit: "30 min",
    gradient: "linear-gradient(135deg,#1a6bb5,#4a9be6)",
  },
  {
    icon: "⚡",
    difficulty: { en: "Medium – Hard", ar: "متوسط – صعب" },
    duration: "20–40 min",
    title: { en: "HIIT Training", ar: "تدريب HIIT" },
    desc: {
      en: "Short intense exercises followed by short rest periods, burns fat and strengthens heart.",
      ar: "تمارين مكثفة قصيرة تعقبها فترات راحة قصيرة، تحرق الدهون وتقوي القلب.",
    },
    benefits: {
      en: ["Rapidly increases heart efficiency","Burns fat even after exercise","Improves insulin sensitivity","Saves time (effective in short time)"],
      ar: ["يزيد كفاءة القلب بسرعة","يحرق الدهون حتى بعد التمرين","يحسن حساسية الأنسولين","يوفر الوقت (فعّال في وقت قصير)"],
    },
    howTo: {
      en: "Warm-up (5 min), 30 sec intense exercise followed by 30 sec rest, repeat 10–15 times, cool-down (5 min). For advanced only.",
      ar: "إحماء (5 دقائق)، 30 ثانية تمرين مكثف ثم 30 ثانية راحة، كرر 10–15 مرة، تبريد (5 دقائق). للمتقدمين فقط.",
    },
    efficiency: 95, calories: "450", stars: 5, calUnit: "20 min",
    gradient: "linear-gradient(135deg,#7b2ff7,#2e8bc0)",
  },
  {
    icon: "💃",
    difficulty: { en: "Easy – Medium", ar: "سهل – متوسط" },
    duration: "30–45 min",
    title: { en: "Aerobic Exercises", ar: "التمارين الهوائية" },
    desc: {
      en: "Rhythmic exercises that rely on oxygen for energy, excellent for the heart.",
      ar: "تمارين إيقاعية تعتمد على الأكسجين للطاقة، ممتازة للقلب.",
    },
    benefits: {
      en: ["Improves circulation throughout body","Increases lung oxygen efficiency","Reduces stress and anxiety","Regulates heart rate and blood pressure"],
      ar: ["يحسن الدورة الدموية في الجسم","يزيد كفاءة الرئتين في الأكسجين","يقلل التوتر والقلق النفسي","ينظم معدل ضربات القلب وضغط الدم"],
    },
    howTo: {
      en: "Warm-up (5–10 min light exercises), rhythmic exercises (20–30 min) with music, cool-down and stretching (5–10 min).",
      ar: "إحماء (5–10 دقائق تمارين خفيفة)، تمارين إيقاعية (20–30 دقيقة) مع موسيقى، تبريد وتمدد (5–10 دقائق).",
    },
    efficiency: 85, calories: "350", stars: 4.5, calUnit: "30 min",
    gradient: "linear-gradient(135deg,#0d4a8a,#00b4ff)",
  },
  {
    icon: "🪜",
    difficulty: { en: "Easy – Medium", ar: "سهل – متوسط" },
    duration: "20–30 min",
    title: { en: "Stair Climbing", ar: "صعود السلالم" },
    desc: {
      en: "Simple and effective exercise that can be done anywhere, strengthens heart and legs.",
      ar: "تمرين بسيط وفعّال يمكن ممارسته في أي مكان، يقوي القلب والساقين.",
    },
    benefits: {
      en: ["Burns more calories than running","Strengthens thigh and glute muscles","Improves balance and coordination","Increases cardiac endurance"],
      ar: ["يحرق سعرات أكثر من الجري","يقوي عضلات الفخذ والأرداف","يحسن التوازن والتنسيق الحركي","يزيد التحمل القلبي"],
    },
    howTo: {
      en: "Start with slow up and down (5 min), increase speed (10–20 min). Can use stair climber machine or regular stairs at home.",
      ar: "ابدأ بصعود وهبوط بطيء (5 دقائق)، زد السرعة (10–20 دقيقة). يمكن استخدام جهاز السلم أو سلالم المنزل.",
    },
    efficiency: 80, calories: "400", stars: 4, calUnit: "20 min",
    gradient: "linear-gradient(135deg,#1a6bb5,#2e8bc0)",
  },
  {
    icon: "⛸️",
    difficulty: { en: "Easy – Medium", ar: "سهل – متوسط" },
    duration: "20–40 min",
    title: { en: "Skating", ar: "التزلج" },
    desc: {
      en: "Fun recreational exercise that strengthens heart, core muscles and improves balance.",
      ar: "تمرين ترفيهي ممتع يقوي القلب وعضلات الجذع ويحسن التوازن.",
    },
    benefits: {
      en: ["Strengthens abdominal and back muscles","Improves balance and coordination","Low impact on joints","Improves mood and reduces depression"],
      ar: ["يقوي عضلات البطن والظهر","يحسن التوازن والتنسيق العضلي","تأثير منخفض على المفاصل","يحسن الحالة المزاجية ويقلل الاكتئاب"],
    },
    howTo: {
      en: "Learn basics with trainer, warm-up (5–10 min light skating), intensive skating (15–25 min), cool-down. Always use protective gear.",
      ar: "تعلم الأساسيات مع مدرب، إحماء (5–10 دقائق تزلج خفيف)، تزلج مكثف (15–25 دقيقة)، تبريد. استخدم معدات الحماية دائماً.",
    },
    efficiency: 75, calories: "300", stars: 4, calUnit: "30 min",
    gradient: "linear-gradient(135deg,#006994,#1a6bb5)",
  },
  {
    icon: "🥾",
    difficulty: { en: "Medium – Hard", ar: "متوسط – صعب" },
    duration: "30–50 min",
    title: { en: "Hiking", ar: "المشي الجبلي" },
    desc: {
      en: "Combines cardiovascular exercise with nature exposure, excellent for mental and heart health.",
      ar: "يجمع بين التمارين القلبية والتعرض للطبيعة، ممتاز لصحة العقل والقلب.",
    },
    benefits: {
      en: ["Improves cardiovascular endurance","Reduces stress hormones significantly","Strengthens leg and core muscles","Increases vitamin D from sunlight"],
      ar: ["يحسن التحمل القلبي الوعائي","يقلل هرمونات التوتر بشكل ملحوظ","يقوي عضلات الساق والجذع","يزيد فيتامين D من أشعة الشمس"],
    },
    howTo: {
      en: "Choose suitable trail, wear proper hiking shoes, carry water, maintain steady pace, enjoy nature while exercising. Start with easy trails.",
      ar: "اختر مساراً مناسباً، ارتدِ أحذية مناسبة، احمل ماءً، حافظ على وتيرة ثابتة، استمتع بالطبيعة أثناء التمرين. ابدأ بمسارات سهلة.",
    },
    efficiency: 82, calories: "350", stars: 4.5, calUnit: "30 min",
    gradient: "linear-gradient(135deg,#2d6a4f,#1a6bb5)",
  },
  {
    icon: "🔄",
    difficulty: { en: "Medium", ar: "متوسط" },
    duration: "30–45 min",
    title: { en: "Circuit Training", ar: "التدريب الدائري" },
    desc: {
      en: "Combination of cardio and strength exercises in sequence, maximizes heart benefits.",
      ar: "مزيج من تمارين الكارديو والقوة بالتسلسل، يعظّم فوائد القلب.",
    },
    benefits: {
      en: ["Improves both strength and endurance","Keeps heart rate elevated throughout","Burns calories during and after exercise","Prevents workout boredom with variety"],
      ar: ["يحسن القوة والتحمل معاً","يبقي معدل ضربات القلب مرتفعاً","يحرق سعرات أثناء التمرين وبعده","يمنع الملل بتنوع التمارين"],
    },
    howTo: {
      en: "Perform different exercises (jumping jacks, push-ups, squats, etc.) for 30–60 seconds each with 15 sec rest between. Complete 3–5 circuits.",
      ar: "نفّذ تمارين مختلفة (قفز، ضغط، قرفصاء...) 30–60 ثانية لكل منها مع 15 ثانية راحة بينها. أكمل 3–5 دورات.",
    },
    efficiency: 88, calories: "400", stars: 4.5, calUnit: "30 min",
    gradient: "linear-gradient(135deg,#7b2ff7,#1a6bb5)",
  },
];

const T = {
  en: {
    dir: "ltr",
    title: "Heart Strengthening Exercises",
    subtitle: "Advanced Cardiovascular Training Guide",
    nightMode: "🌙 Night Mode",
    dayMode: "☀️ Day Mode",
    arabic: "🌐 العربية",
    english: "🌐 English",
    introTitle: "Heart Exercises: Prevention and Treatment",
    introText: "Cardiovascular exercises are essential for maintaining heart health. These exercises strengthen the heart muscle, improve circulation, lower blood pressure, reduce bad cholesterol, and increase lung efficiency. Performing 150 minutes of moderate-intensity exercise weekly protects you from heart disease.",
    introSub: "Choose exercises suitable for your fitness level and start with short sessions that gradually increase. Consult your doctor before starting any exercise program if you have health issues.",
    howTo: "▶ How to Perform:",
    heartEff: "Heart Efficiency",
    calories: "Calories",
    stars: "Stars",
    diffLabel: "Difficulty:",
    durationLabel: "Duration:",
    benefit: "Benefits:",
    footerText: "A healthy heart in a healthy body. Start today with the simplest exercises and gradually increase duration and intensity. Exercise regularly and make it part of your daily routine.",
    footerSub: "© 2024 Advanced Heart Strengthening Exercises. All rights reserved.",
    scrollTop: "↑",
    filterAll: "All",
    filterEasy: "Easy",
    filterMedium: "Medium",
    filterHard: "Hard",
  },
  ar: {
    dir: "rtl",
    title: "تمارين تقوية القلب",
    subtitle: "دليل التدريب القلبي الوعائي المتقدم",
    nightMode: "🌙 الوضع الليلي",
    dayMode: "☀️ الوضع النهاري",
    arabic: "🌐 العربية",
    english: "🌐 English",
    introTitle: "تمارين القلب: الوقاية والعلاج",
    introText: "التمارين القلبية الوعائية ضرورية للحفاظ على صحة القلب. تقوي هذه التمارين عضلة القلب وتحسن الدورة الدموية وتخفض ضغط الدم وتقلل الكوليسترول الضار وتزيد كفاءة الرئتين. أداء 150 دقيقة أسبوعياً يحميك من أمراض القلب.",
    introSub: "اختر التمارين المناسبة لمستواك وابدأ بجلسات قصيرة تزيد تدريجياً. استشر طبيبك قبل بدء أي برنامج رياضي إذا كنت تعاني من مشاكل صحية.",
    howTo: "▶ كيفية الأداء:",
    heartEff: "كفاءة القلب",
    calories: "السعرات",
    stars: "النجوم",
    diffLabel: "الصعوبة:",
    durationLabel: "المدة:",
    benefit: "الفوائد:",
    footerText: "قلب سليم في جسم سليم. ابدأ اليوم بأبسط التمارين وزد المدة والكثافة تدريجياً. مارس الرياضة بانتظام واجعلها جزءاً من روتينك اليومي.",
    footerSub: "© 2024 تمارين تقوية القلب المتقدمة. جميع الحقوق محفوظة.",
    scrollTop: "↑",
    filterAll: "الكل",
    filterEasy: "سهل",
    filterMedium: "متوسط",
    filterHard: "صعب",
  },
};

// ─── PARTICLE CANVAS ─────────────────────────────────────────────────────────
function ParticleCanvas({ dark }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let W, H, particles = [], raf;
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    for (let i = 0; i < 55; i++) {
      particles.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.5 + 0.5, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, alpha: Math.random() * 0.5 + 0.1 });
    }
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dark ? `rgba(0,180,255,${p.alpha})` : `rgba(26,107,181,${p.alpha * 0.5})`;
        ctx.fill();
      });
      // connect nearby
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = dark ? `rgba(0,180,255,${0.12 * (1 - d / 100)})` : `rgba(26,107,181,${0.07 * (1 - d / 100)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [dark]);
  return <canvas ref={canvasRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }} />;
}

// ─── STAR DISPLAY ─────────────────────────────────────────────────────────────
function Stars({ count }) {
  return (
    <span style={{ fontSize: "1rem" }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: i <= Math.floor(count) ? "#ffd700" : i - 0.5 === count ? "#ffd700" : "#555", opacity: i <= count ? 1 : 0.3 }}>★</span>
      ))}
    </span>
  );
}

// ─── EXERCISE CARD ───────────────────────────────────────────────────────────
function ExerciseCard({ ex, lang, dark, delay }) {
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  const t = T[lang];

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const cardBg = dark ? "rgba(10,25,60,0.92)" : "rgba(255,255,255,0.95)";
  const textColor = dark ? "#c8e8ff" : "#1a2a4a";
  const subColor = dark ? "#7aadd4" : "#555";
  const borderColor = dark ? "rgba(0,180,255,0.25)" : "rgba(26,107,181,0.15)";
  const howBg = dark ? "rgba(0,40,100,0.5)" : "rgba(230,245,255,0.8)";

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: cardBg,
        borderRadius: "22px",
        border: `1px solid ${borderColor}`,
        overflow: "hidden",
        boxShadow: hovered
          ? (dark ? "0 30px 60px rgba(0,0,0,0.5), 0 0 30px rgba(0,180,255,0.25)" : "0 25px 50px rgba(0,0,0,0.18), 0 0 20px rgba(26,107,181,0.15)")
          : (dark ? "0 10px 30px rgba(0,0,0,0.4)" : "0 8px 25px rgba(0,0,0,0.1)"),
        transition: "all 0.45s cubic-bezier(0.175,0.885,0.32,1.275)",
        transform: visible ? (hovered ? "translateY(-14px) scale(1.025)" : "translateY(0) scale(1)") : "translateY(40px) scale(0.95)",
        opacity: visible ? 1 : 0,
        transitionDelay: visible ? `${delay * 0.08}s` : "0s",
        position: "relative",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Top gradient bar */}
      <div style={{ height: "5px", background: ex.gradient, borderRadius: "22px 22px 0 0" }} />

      {/* Icon header */}
      <div style={{
        background: ex.gradient,
        padding: "28px 25px 22px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.15) 0%, transparent 60%)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: "14px", zIndex: 1 }}>
          <div style={{
            fontSize: "2.5rem",
            background: "rgba(255,255,255,0.2)",
            borderRadius: "50%",
            width: "60px", height: "60px",
            display: "flex", alignItems: "center", justifyContent: "center",
            backdropFilter: "blur(4px)",
            animation: hovered ? "none" : "pulse 3s infinite",
          }}>
            {ex.icon}
          </div>
          <div>
            <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.78rem", fontWeight: 600, letterSpacing: "0.5px" }}>
              {t.diffLabel} {ex.difficulty[lang]}
            </div>
            <div style={{ color: "white", fontSize: "1.6rem", fontWeight: 800 }}>{ex.title[lang]}</div>
          </div>
        </div>
        <div style={{ textAlign: "center", zIndex: 1 }}>
          <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.75rem" }}>{t.durationLabel}</div>
          <div style={{ color: "white", fontWeight: 800, fontSize: "1.1rem" }}>{ex.duration}</div>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "22px 24px" }}>
        <p style={{ color: subColor, marginBottom: "16px", lineHeight: 1.7, fontSize: "0.97rem" }}>{ex.desc[lang]}</p>

        {/* Benefits */}
        <div style={{ marginBottom: "16px" }}>
          <div style={{ color: textColor, fontWeight: 700, marginBottom: "8px", fontSize: "0.9rem", opacity: 0.8 }}>{t.benefit}</div>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {ex.benefits[lang].map((b, i) => (
              <li key={i} style={{
                color: subColor,
                padding: "7px 0",
                borderBottom: `1px dashed ${dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)"}`,
                fontSize: "0.92rem",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}>
                <span style={{ color: "#00b4ff", fontSize: "0.85rem" }}>♥</span>
                {b}
              </li>
            ))}
          </ul>
        </div>

        {/* How to */}
        <div style={{ background: howBg, borderRadius: "14px", padding: "16px 18px", marginBottom: "18px", border: `1px solid ${dark ? "rgba(0,180,255,0.15)" : "rgba(26,107,181,0.1)"}` }}>
          <div style={{ color: "#00b4ff", fontWeight: 700, marginBottom: "8px", fontSize: "0.95rem" }}>{t.howTo}</div>
          <p style={{ color: subColor, fontSize: "0.9rem", lineHeight: 1.7 }}>
            {expanded ? ex.howTo[lang] : ex.howTo[lang].slice(0, 80) + "..."}
          </p>
          <button onClick={() => setExpanded(!expanded)} style={{ background: "none", border: "none", color: "#00b4ff", cursor: "pointer", fontSize: "0.85rem", padding: "4px 0", fontWeight: 600, marginTop: "4px" }}>
            {expanded ? (lang === "ar" ? "عرض أقل ▲" : "Show less ▲") : (lang === "ar" ? "عرض المزيد ▼" : "Show more ▼")}
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)"}`, paddingTop: "16px" }}>
          {[
            { val: ex.efficiency + "%", label: t.heartEff },
            { val: ex.calories, label: `${t.calories}/${ex.calUnit}` },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.7rem", fontWeight: 800, color: "#00b4ff", textShadow: dark ? "0 0 10px rgba(0,180,255,0.4)" : "none" }}>{s.val}</div>
              <div style={{ fontSize: "0.78rem", color: subColor, opacity: 0.8 }}>{s.label}</div>
            </div>
          ))}
          <div style={{ textAlign: "center" }}>
            <Stars count={ex.stars} />
            <div style={{ fontSize: "0.78rem", color: subColor, opacity: 0.8, marginTop: "2px" }}>{t.stars}</div>
          </div>
        </div>

        {/* Efficiency bar */}
        <div style={{ marginTop: "14px" }}>
          <div style={{ background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)", borderRadius: "100px", height: "6px", overflow: "hidden" }}>
            <div style={{
              width: `${ex.efficiency}%`,
              height: "100%",
              background: ex.gradient,
              borderRadius: "100px",
              transition: "width 1.5s ease",
              boxShadow: dark ? "0 0 8px rgba(0,180,255,0.5)" : "none",
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function HeartExercises() {
  const [lang, setLang] = useState("en");
  const [dark, setDark] = useState(false);
  const [filter, setFilter] = useState("all");
  const [showTop, setShowTop] = useState(false);
  const [heartbeat, setHeartbeat] = useState(false);
  const t = T[lang];

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const id = setInterval(() => { setHeartbeat(true); setTimeout(() => setHeartbeat(false), 800); }, 2000);
    return () => clearInterval(id);
  }, []);

  const filtered = exercises.filter(ex => {
    if (filter === "all") return true;
    const d = ex.difficulty.en.toLowerCase();
    if (filter === "easy") return d.includes("easy") && !d.includes("hard");
    if (filter === "medium") return d.includes("medium");
    if (filter === "hard") return d.includes("hard");
    return true;
  });

  const bg = dark ? "linear-gradient(135deg,#030b1a 0%,#050f25 100%)" : "linear-gradient(135deg,#f0f8ff 0%,#e0f0ff 100%)";
  const headerBg = dark ? "linear-gradient(135deg,#040d22,#071530)" : "linear-gradient(135deg,#1a6bb5,#0d4a8a)";
  const textSub = dark ? "#7aadd4" : "#444";
  const cardBg = dark ? "rgba(5,18,45,0.95)" : "rgba(255,255,255,0.98)";
  const btnBase = { border: "none", cursor: "pointer", borderRadius: "30px", padding: "10px 20px", fontWeight: 700, fontSize: "0.9rem", transition: "all 0.3s ease" };

  const filterBtns = [
    { key: "all", label: t.filterAll },
    { key: "easy", label: t.filterEasy },
    { key: "medium", label: t.filterMedium },
    { key: "hard", label: t.filterHard },
  ];

  const keyframes = `
    @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
    @keyframes heartbeat { 0%,100%{transform:scale(1)} 14%{transform:scale(1.3)} 28%{transform:scale(1.1)} 42%{transform:scale(1.4)} 70%{transform:scale(1)} }
    @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
    @keyframes shimmer { 0%{opacity:0.4} 50%{opacity:1} 100%{opacity:0.4} }
    @keyframes slideDown { from{transform:translateY(-40px);opacity:0} to{transform:translateY(0);opacity:1} }
    @keyframes spin { to{transform:rotate(360deg)} }
    @keyframes glow { 0%,100%{box-shadow:0 0 10px rgba(0,180,255,0.3)} 50%{box-shadow:0 0 25px rgba(0,180,255,0.7),0 0 40px rgba(0,180,255,0.3)} }
    .ctrl-btn:hover { transform:translateY(-3px) scale(1.07) !important; filter:brightness(1.2); }
    .filter-btn:hover { transform:scale(1.05) !important; }
    .scroll-btn:hover { transform:scale(1.1) rotate(5deg) !important; }
    * { box-sizing: border-box; }
  `;

  return (
    <div style={{ background: bg, minHeight: "100vh", direction: t.dir, fontFamily: "'Segoe UI',Tahoma,Geneva,Verdana,sans-serif", transition: "all 0.4s ease", position: "relative" }}>
      <style>{keyframes}</style>
      <ParticleCanvas dark={dark} />

      {/* ── HEADER ── */}
      <header style={{ background: headerBg, padding: "30px 20px 40px", borderRadius: "0 0 35px 35px", boxShadow: dark ? "0 10px 40px rgba(0,80,200,0.3)" : "0 10px 30px rgba(0,0,0,0.18)", position: "relative", overflow: "hidden", animation: "slideDown 0.7s ease", zIndex: 10 }}>
        {/* animated radial overlays */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "radial-gradient(circle at 15% 80%,rgba(0,247,255,0.2) 0%,transparent 50%), radial-gradient(circle at 85% 20%,rgba(0,180,255,0.2) 0%,transparent 50%)", animation: "shimmer 6s infinite" }} />

        <div style={{ maxWidth: "1300px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", position: "relative", zIndex: 2 }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: "14px", animation: "float 5s infinite ease-in-out" }}>
            <div style={{ fontSize: "2.8rem", filter: "drop-shadow(0 0 12px rgba(255,71,87,0.8))", animation: heartbeat ? "heartbeat 0.8s ease" : "pulse 3s infinite" }}>❤️</div>
            <div>
              <div style={{ fontSize: "1.85rem", fontWeight: 900, background: "linear-gradient(to right,#ffffff,#a1d8ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{t.title}</div>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.88rem", fontWeight: 500 }}>{t.subtitle}</div>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <button className="ctrl-btn" style={{ ...btnBase, background: "rgba(255,255,255,0.15)", color: "white", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)" }}
              onClick={() => setLang(lang === "en" ? "ar" : "en")}>
              {lang === "en" ? t.arabic : t.english}
            </button>
            <button className="ctrl-btn" style={{ ...btnBase, background: dark ? "rgba(255,220,50,0.2)" : "rgba(10,30,70,0.3)", color: "white", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)", animation: "glow 3s infinite" }}
              onClick={() => setDark(!dark)}>
              {dark ? t.dayMode : t.nightMode}
            </button>
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main style={{ maxWidth: "1300px", margin: "0 auto", padding: "40px 20px", position: "relative", zIndex: 5 }}>

        {/* Intro card */}
        <section style={{ background: cardBg, borderRadius: "24px", padding: "48px 42px", textAlign: "center", marginBottom: "40px", backdropFilter: "blur(16px)", border: `1px solid ${dark ? "rgba(0,180,255,0.15)" : "rgba(26,107,181,0.1)"}`, boxShadow: dark ? "0 10px 40px rgba(0,0,0,0.4),0 0 30px rgba(0,180,255,0.07)" : "0 10px 35px rgba(0,0,0,0.1)", transition: "all 0.4s ease", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "4px", background: "linear-gradient(to right,transparent,#00b4ff,#1a6bb5,transparent)" }} />
          <h2 style={{ fontSize: "2.4rem", fontWeight: 900, color: "#00b4ff", marginBottom: "20px", animation: "float 5s infinite ease-in-out" }}>{t.introTitle}</h2>
          <div style={{ width: "120px", height: "4px", background: "linear-gradient(to right,transparent,#00b4ff,transparent)", margin: "0 auto 28px", borderRadius: "4px" }} />
          <p style={{ maxWidth: "860px", margin: "0 auto 30px", fontSize: "1.15rem", lineHeight: 1.85, color: textSub }}>{t.introText}</p>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", position: "relative", margin: "20px 0" }}>
            <div style={{ position: "absolute", borderRadius: "50%", width: "90px", height: "90px", background: "radial-gradient(circle,rgba(255,71,87,0.35),transparent)", animation: "pulse 2s infinite" }} />
            <div style={{ fontSize: "4rem", animation: heartbeat ? "heartbeat 0.8s ease" : "pulse 2s infinite", filter: "drop-shadow(0 0 18px rgba(255,71,87,0.8))" }}>❤️</div>
          </div>
          <p style={{ maxWidth: "740px", margin: "0 auto", fontSize: "1rem", color: textSub, lineHeight: 1.75, opacity: 0.85 }}>{t.introSub}</p>
        </section>

        {/* Filter buttons */}
        <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginBottom: "36px", flexWrap: "wrap" }}>
          {filterBtns.map(fb => (
            <button key={fb.key} className="filter-btn"
              style={{ ...btnBase, background: filter === fb.key ? "linear-gradient(135deg,#1a6bb5,#00b4ff)" : (dark ? "rgba(255,255,255,0.08)" : "rgba(26,107,181,0.1)"), color: filter === fb.key ? "white" : (dark ? "#7aadd4" : "#1a6bb5"), boxShadow: filter === fb.key ? "0 4px 15px rgba(0,180,255,0.35)" : "none" }}
              onClick={() => setFilter(fb.key)}
            >
              {fb.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))", gap: "32px" }}>
          {filtered.map((ex, i) => (
            <ExerciseCard key={i} ex={ex} lang={lang} dark={dark} delay={i} />
          ))}
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer style={{ background: dark ? "linear-gradient(135deg,#020810,#04122a)" : "linear-gradient(135deg,#0d4a8a,#06305e)", padding: "50px 20px 30px", borderRadius: "30px 30px 0 0", marginTop: "60px", position: "relative", overflow: "hidden", zIndex: 5 }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "4px", background: "linear-gradient(to right,transparent,#00b4ff,#4a9be6,transparent)" }} />
        <div style={{ textAlign: "center", position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: "3.2rem", filter: "drop-shadow(0 0 18px rgba(255,71,87,0.9))", marginBottom: "20px", animation: heartbeat ? "heartbeat 0.8s ease" : "pulse 2s infinite" }}>❤️</div>
          <p style={{ color: "rgba(255,255,255,0.85)", maxWidth: "680px", margin: "0 auto 16px", lineHeight: 1.85, fontSize: "1.1rem" }}>{t.footerText}</p>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.88rem" }}>{t.footerSub}</p>
        </div>
      </footer>

      {/* Scroll to top */}
      {showTop && (
        <button className="scroll-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          style={{ position: "fixed", bottom: "30px", [lang === "ar" ? "left" : "right"]: "28px", width: "52px", height: "52px", borderRadius: "50%", background: "linear-gradient(135deg,#1a6bb5,#00b4ff)", color: "white", border: "none", fontSize: "1.4rem", cursor: "pointer", boxShadow: "0 6px 20px rgba(0,180,255,0.4)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.3s ease", animation: "glow 2s infinite" }}>
          {t.scrollTop}
        </button>
      )}
    </div>
  );
}

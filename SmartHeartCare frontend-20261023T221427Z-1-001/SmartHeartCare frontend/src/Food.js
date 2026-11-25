import { useState, useEffect } from "react";

const translations = {
  en: {
    title: "Ultimate Heart-Healthy Foods Guide",
    subtitle: "Nutrition for a Healthy Heart",
    intro: "The food you eat directly impacts your heart health. A heart-healthy diet can reduce the risk of cardiovascular diseases, lower blood pressure and cholesterol, and help maintain a healthy weight.",
    allFoods: "All Foods",
    healthyFoods: "Heart-Healthy Foods",
    harmfulFoods: "Harmful Heart Foods",
    nightMode: "Night Mode",
    dayMode: "Day Mode",
    arabic: "عربي",
    english: "English",
    excellentHeart: "Excellent for Heart",
    harmfulHeart: "Harmful for Heart",
    weeklyPlan: "Weekly Heart-Healthy Diet Plan",
    weeklyDesc: "Follow this 7-day meal plan to optimize your cardiovascular health",
    monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday",
    thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday",
    breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack",
    heartStats: "Heart Health Stats",
    healthyCount: "Healthy Foods",
    harmfulCount: "Harmful Foods",
    total: "Total",
    benefits: "Benefits",
    calories: "Cal/100g",
    grade: "Grade",
    scrollTop: "Back to top",
  },
  ar: {
    title: "الدليل الشامل للأغذية الصحية للقلب",
    subtitle: "تغذية من أجل قلب سليم",
    intro: "الطعام الذي تتناوله يؤثر مباشرة على صحة قلبك. يمكن لنظام غذائي صحي للقلب أن يقلل من خطر أمراض القلب والأوعية الدموية، ويخفض ضغط الدم والكوليسترول.",
    allFoods: "جميع الأطعمة",
    healthyFoods: "أطعمة صحية للقلب",
    harmfulFoods: "أطعمة ضارة بالقلب",
    nightMode: "الوضع الليلي",
    dayMode: "الوضع النهاري",
    arabic: "عربي",
    english: "English",
    excellentHeart: "ممتاز للقلب",
    harmfulHeart: "ضار بالقلب",
    weeklyPlan: "خطة الغذاء الأسبوعية الصحية للقلب",
    weeklyDesc: "اتبع خطة الوجبات لمدة 7 أيام لتحسين صحة القلب والأوعية الدموية",
    monday: "الاثنين", tuesday: "الثلاثاء", wednesday: "الأربعاء",
    thursday: "الخميس", friday: "الجمعة", saturday: "السبت", sunday: "الأحد",
    breakfast: "الإفطار", lunch: "الغداء", dinner: "العشاء", snack: "وجبة خفيفة",
    heartStats: "إحصائيات صحة القلب",
    healthyCount: "أطعمة صحية",
    harmfulCount: "أطعمة ضارة",
    total: "الإجمالي",
    benefits: "الفوائد",
    calories: "سعرة/100غ",
    grade: "التقييم",
    scrollTop: "العودة للأعلى",
  }
};

const foods = [
  {
    id: 1, category: "healthy",
    nameEn: "Spinach & Kale", nameAr: "السبانخ والكرنب",
    categoryEn: "Leafy Greens", categoryAr: "خضروات ورقية",
    descEn: "Rich in vitamins, minerals, and powerful antioxidants for cardiovascular health.",
    descAr: "غنية بالفيتامينات والمعادن ومضادات الأكسدة لصحة القلب والأوعية الدموية.",
    benefitsEn: ["High in nitrates that lower blood pressure", "Rich in potassium for heart muscle", "Contains antioxidants that protect arteries", "Reduces heart disease risk by 16%"],
    benefitsAr: ["غنية بالنترات لخفض ضغط الدم", "غنية بالبوتاسيوم لعضلة القلب", "تحتوي مضادات أكسدة تحمي الشرايين", "تقلل خطر أمراض القلب بنسبة 16٪"],
    calories: 23, omega: null, fat: null, grade: "A+",
    icon: "🥬", color: "#22c55e"
  },
  {
    id: 2, category: "healthy",
    nameEn: "Salmon & Mackerel", nameAr: "السلمون والماكريل",
    categoryEn: "Fatty Fish", categoryAr: "أسماك دهنية",
    descEn: "Exceptional source of Omega-3 fatty acids for cardiovascular protection.",
    descAr: "مصدر استثنائي لأحماض أوميغا-3 الدهنية لحماية القلب.",
    benefitsEn: ["Lowers triglycerides by 15-30%", "Reduces risk of arrhythmias", "Decreases blood pressure", "Prevents blood clot formation"],
    benefitsAr: ["يخفض الدهون الثلاثية بنسبة 15-30٪", "يقلل خطر اضطرابات نظم القلب", "يخفض ضغط الدم", "يمنع تكوين الجلطات الدموية"],
    calories: 206, omega: "Very High", grade: "A+",
    icon: "🐟", color: "#3b82f6"
  },
  {
    id: 3, category: "healthy",
    nameEn: "Almonds & Walnuts", nameAr: "اللوز والجوز",
    categoryEn: "Nuts & Seeds", categoryAr: "مكسرات وبذور",
    descEn: "Packed with healthy fats, fiber, protein, and heart-protective nutrients.",
    descAr: "مليئة بالدهون الصحية والألياف والبروتين والمغذيات الواقية للقلب.",
    benefitsEn: ["Reduces LDL cholesterol by 10-15%", "Rich in monounsaturated fats", "High in Vitamin E antioxidant", "Reduces inflammation markers"],
    benefitsAr: ["يقلل الكوليسترول الضار بنسبة 10-15٪", "غني بالدهون الأحادية غير المشبعة", "مرتفع في فيتامين E", "يقلل علامات الالتهاب"],
    calories: 579, grade: "A+",
    icon: "🥜", color: "#f59e0b"
  },
  {
    id: 4, category: "healthy",
    nameEn: "Blueberries", nameAr: "التوت الأزرق",
    categoryEn: "Berries", categoryAr: "التوت",
    descEn: "Bursting with antioxidants that protect blood vessels and heart tissue.",
    descAr: "مليء بمضادات الأكسدة التي تحمي الأوعية الدموية وأنسجة القلب.",
    benefitsEn: ["Rich in flavonoids reducing heart risk", "Lowers blood pressure naturally", "Reduces oxidative stress", "Improves blood vessel function"],
    benefitsAr: ["غني بالفلافونويد لتقليل خطر القلب", "يخفض ضغط الدم بشكل طبيعي", "يقلل الإجهاد التأكسدي", "يحسن وظيفة الأوعية الدموية"],
    calories: 57, grade: "A",
    icon: "🫐", color: "#7c3aed"
  },
  {
    id: 5, category: "healthy",
    nameEn: "Avocado", nameAr: "الأفوكادو",
    categoryEn: "Healthy Fats", categoryAr: "دهون صحية",
    descEn: "Rich in monounsaturated fats that improve cholesterol and heart health.",
    descAr: "غني بالدهون الأحادية غير المشبعة التي تحسن الكوليسترول وصحة القلب.",
    benefitsEn: ["Reduces LDL while raising HDL", "High in potassium reducing blood pressure", "Contains oleic acid fighting inflammation", "Rich in folate protecting the heart"],
    benefitsAr: ["يقلل الكوليسترول الضار ويرفع المفيد", "مرتفع في البوتاسيوم لخفض ضغط الدم", "يحتوي حمض الأوليك لمكافحة الالتهاب", "غني بالفولات لحماية القلب"],
    calories: 160, grade: "A",
    icon: "🥑", color: "#16a34a"
  },
  {
    id: 6, category: "healthy",
    nameEn: "Olive Oil", nameAr: "زيت الزيتون",
    categoryEn: "Healthy Oils", categoryAr: "زيوت صحية",
    descEn: "The cornerstone of the Mediterranean diet for heart protection.",
    descAr: "حجر الزاوية في النظام الغذائي المتوسطي لحماية القلب.",
    benefitsEn: ["Rich in antioxidant polyphenols", "Reduces blood pressure significantly", "Lowers risk of heart disease by 30%", "Anti-inflammatory properties"],
    benefitsAr: ["غني بالبوليفينول المضادة للأكسدة", "يخفض ضغط الدم بشكل ملحوظ", "يقلل خطر أمراض القلب بنسبة 30٪", "خصائص مضادة للالتهابات"],
    calories: 884, grade: "A",
    icon: "🫒", color: "#84cc16"
  },
  {
    id: 7, category: "healthy",
    nameEn: "Oats & Whole Grains", nameAr: "الشوفان والحبوب الكاملة",
    categoryEn: "Whole Grains", categoryAر: "حبوب كاملة",
    descEn: "Fiber-rich foods that significantly reduce cholesterol and heart disease risk.",
    descAr: "أطعمة غنية بالألياف تقلل الكوليسترول وخطر أمراض القلب بشكل ملحوظ.",
    benefitsEn: ["Beta-glucan reduces LDL cholesterol", "Regulates blood sugar levels", "Improves gut health and inflammation", "Provides sustained energy"],
    benefitsAr: ["بيتا جلوكان يقلل الكوليسترول الضار", "ينظم مستويات السكر في الدم", "يحسن صحة الأمعاء والالتهاب", "يوفر طاقة متواصلة"],
    calories: 389, grade: "A",
    icon: "🌾", color: "#d97706"
  },
  {
    id: 8, category: "healthy",
    nameEn: "Dark Chocolate", nameAr: "الشوكولاتة الداكنة",
    categoryEn: "Antioxidants", categoryAr: "مضادات الأكسدة",
    descEn: "70%+ cacao contains powerful flavonoids benefiting the heart.",
    descAr: "الكاكاو بنسبة 70٪ أو أكثر يحتوي على فلافونويد قوي يفيد القلب.",
    benefitsEn: ["Improves blood flow within 2 hours", "Lowers blood pressure", "Reduces risk of heart attack", "Powerful antioxidant activity"],
    benefitsAr: ["يحسن تدفق الدم خلال ساعتين", "يخفض ضغط الدم", "يقلل خطر النوبة القلبية", "نشاط قوي لمضادات الأكسدة"],
    calories: 598, grade: "B+",
    icon: "🍫", color: "#92400e"
  },
  {
    id: 9, category: "danger",
    nameEn: "Processed Meats", nameAr: "اللحوم المصنعة",
    categoryEn: "Processed Foods", categoryAr: "أطعمة مصنعة",
    descEn: "High in sodium, saturated fats, and preservatives damaging to heart health.",
    descAr: "عالية في الصوديوم والدهون المشبعة والمواد الحافظة الضارة بصحة القلب.",
    benefitsEn: ["Increases heart disease risk by 42%", "Very high in harmful sodium", "Contains carcinogenic nitrates", "Raises LDL cholesterol significantly"],
    benefitsAr: ["يزيد خطر أمراض القلب بنسبة 42٪", "عالي جداً في الصوديوم الضار", "يحتوي نترات مسرطنة", "يرفع الكوليسترول الضار بشكل ملحوظ"],
    calories: 330, grade: "F",
    icon: "🥩", color: "#dc2626"
  },
  {
    id: 10, category: "danger",
    nameEn: "Sugary Drinks", nameAr: "المشروبات السكرية",
    categoryEn: "Beverages", categoryAr: "مشروبات",
    descEn: "Excessive sugar intake is directly linked to heart disease and obesity.",
    descAr: "تناول السكر المفرط مرتبط مباشرة بأمراض القلب والسمنة.",
    benefitsEn: ["Increases heart disease risk by 35%", "Causes rapid blood sugar spikes", "Leads to obesity and inflammation", "Raises triglyceride levels"],
    benefitsAr: ["يزيد خطر أمراض القلب بنسبة 35٪", "يسبب ارتفاعات سريعة في سكر الدم", "يؤدي إلى السمنة والالتهاب", "يرفع مستويات الدهون الثلاثية"],
    calories: 41, grade: "F",
    icon: "🥤", color: "#e11d48"
  },
  {
    id: 11, category: "danger",
    nameEn: "Trans Fat Foods", nameAr: "أطعمة الدهون المتحولة",
    categoryEn: "Fried Foods", categoryAr: "أطعمة مقلية",
    descEn: "Trans fats are the most dangerous dietary fat for cardiovascular health.",
    descAr: "الدهون المتحولة هي أخطر الدهون الغذائية لصحة القلب والأوعية الدموية.",
    benefitsEn: ["Raises LDL while lowering HDL", "Increases inflammation throughout body", "Directly linked to heart attacks", "Banned in many countries"],
    benefitsAr: ["يرفع الكوليسترول الضار ويخفض المفيد", "يزيد الالتهاب في جميع أنحاء الجسم", "مرتبط مباشرة بالنوبات القلبية", "محظور في كثير من الدول"],
    calories: 400, grade: "F",
    icon: "🍟", color: "#b45309"
  },
];

const weeklyPlan = {
  en: [
    { day: "Monday", breakfast: "Oatmeal with blueberries & walnuts", lunch: "Salmon salad with olive oil dressing", dinner: "Steamed spinach with grilled chicken", snack: "Handful of almonds" },
    { day: "Tuesday", breakfast: "Avocado toast on whole grain bread", lunch: "Kale & quinoa bowl", dinner: "Mackerel with roasted vegetables", snack: "Dark chocolate (70%+)" },
    { day: "Wednesday", breakfast: "Greek yogurt with mixed berries", lunch: "Olive oil pasta with leafy greens", dinner: "Baked salmon with sweet potato", snack: "Walnuts & blueberries" },
    { day: "Thursday", breakfast: "Whole grain oats with chia seeds", lunch: "Tuna salad with avocado", dinner: "Grilled sardines with green salad", snack: "Sliced apple with almond butter" },
    { day: "Friday", breakfast: "Smoothie: spinach, banana, berries", lunch: "Lentil soup with whole grain bread", dinner: "Salmon stir-fry with broccoli", snack: "Mixed nuts" },
    { day: "Saturday", breakfast: "Poached eggs with avocado", lunch: "Mediterranean salad with olive oil", dinner: "Baked mackerel with quinoa", snack: "Fresh blueberries" },
    { day: "Sunday", breakfast: "Whole grain pancakes with berries", lunch: "Vegetable soup with kale", dinner: "Grilled salmon with steamed greens", snack: "Dark chocolate & almonds" },
  ],
  ar: [
    { day: "الاثنين", breakfast: "شوفان مع التوت الأزرق والجوز", lunch: "سلطة سلمون بتتبيلة زيت زيتون", dinner: "سبانخ على البخار مع دجاج مشوي", snack: "حفنة لوز" },
    { day: "الثلاثاء", breakfast: "توست أفوكادو على خبز الحبوب الكاملة", lunch: "وعاء كرنب وكينوا", dinner: "ماكريل مع خضروات مشوية", snack: "شوكولاتة داكنة (70٪+)" },
    { day: "الأربعاء", breakfast: "زبادي يوناني مع توت مشكل", lunch: "معكرونة بزيت الزيتون والخضروات الورقية", dinner: "سلمون مخبوز مع بطاطا حلوة", snack: "جوز وتوت أزرق" },
    { day: "الخميس", breakfast: "شوفان كامل مع بذور الشيا", lunch: "سلطة تونة مع أفوكادو", dinner: "سردين مشوي مع سلطة خضراء", snack: "تفاح شرائح مع زبدة اللوز" },
    { day: "الجمعة", breakfast: "عصير: سبانخ، موز، توت", lunch: "حساء عدس مع خبز حبوب كاملة", dinner: "سلمون مقلي مع بروكلي", snack: "مكسرات مشكلة" },
    { day: "السبت", breakfast: "بيض مسلوق مع أفوكادو", lunch: "سلطة متوسطية بزيت الزيتون", dinner: "ماكريل مخبوز مع كينوا", snack: "توت أزرق طازج" },
    { day: "الأحد", breakfast: "فطائر حبوب كاملة مع توت", lunch: "حساء خضار مع كرنب", dinner: "سلمون مشوي مع خضار على البخار", snack: "شوكولاتة داكنة ولوز" },
  ]
};

export default function HeartHealthGuide() {
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState("en");
  const [filter, setFilter] = useState("all");
  const [visibleCards, setVisibleCards] = useState([]);
  const [showWeekly, setShowWeekly] = useState(false);
  const t = translations[lang];
  const isAr = lang === "ar";

  useEffect(() => {
    const timer = setTimeout(() => {
      foods.forEach((_, i) => {
        setTimeout(() => setVisibleCards(prev => [...prev, i]), i * 120);
      });
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const filteredFoods = foods.filter(f => filter === "all" || f.category === filter);

  const styles = {
    app: {
      minHeight: "100vh",
      background: darkMode
        ? "linear-gradient(135deg, #020b18 0%, #041230 50%, #050d22 100%)"
        : "linear-gradient(135deg, #f0fff4 0%, #e6f7ff 100%)",
      color: darkMode ? "#c8e6ff" : "#1a2a3a",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      transition: "all 0.5s ease",
      direction: isAr ? "rtl" : "ltr",
      overflowX: "hidden",
    },
    header: {
      background: darkMode
        ? "linear-gradient(135deg, #030d1f 0%, #071a3e 50%, #030b1a 100%)"
        : "linear-gradient(135deg, #1a6b3c 0%, #1a4d8a 100%)",
      padding: "40px 32px",
      boxShadow: darkMode
        ? "0 8px 40px rgba(0,80,255,0.3), 0 0 80px rgba(0,40,150,0.2)"
        : "0 8px 40px rgba(0,0,0,0.25)",
      position: "relative",
      overflow: "hidden",
      animation: "slideDown 0.8s ease",
    },
    headerInner: {
      maxWidth: 1400,
      margin: "0 auto",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 20,
    },
    logo: {
      display: "flex",
      alignItems: "center",
      gap: 16,
    },
    logoTitle: {
      fontSize: "clamp(1.4rem, 3vw, 2.4rem)",
      fontWeight: "bold",
      background: darkMode
        ? "linear-gradient(90deg, #5bc8ff, #a0d8ff, #ffffff)"
        : "linear-gradient(90deg, #ffffff, #a1ffb8, #a1d8ff)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      margin: 0,
    },
    controls: {
      display: "flex",
      gap: 12,
      flexWrap: "wrap",
      alignItems: "center",
    },
    btn: (active, color = "#2563eb") => ({
      padding: "10px 20px",
      borderRadius: 50,
      border: `2px solid ${active ? color : "rgba(255,255,255,0.3)"}`,
      background: active ? color : "rgba(255,255,255,0.1)",
      color: "white",
      cursor: "pointer",
      fontWeight: 600,
      fontSize: "0.95rem",
      transition: "all 0.3s ease",
      backdropFilter: "blur(10px)",
    }),
    nightBtn: {
      padding: "10px 22px",
      borderRadius: 50,
      border: darkMode ? "2px solid #3b82f6" : "2px solid rgba(255,255,255,0.4)",
      background: darkMode ? "linear-gradient(135deg, #1e40af, #1d4ed8)" : "rgba(255,255,255,0.15)",
      color: "white",
      cursor: "pointer",
      fontWeight: 700,
      fontSize: "0.95rem",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      gap: 8,
      boxShadow: darkMode ? "0 0 20px rgba(59,130,246,0.6)" : "none",
    },
    main: {
      maxWidth: 1400,
      margin: "0 auto",
      padding: "32px 20px",
    },
    introCard: {
      background: darkMode ? "rgba(10,30,70,0.8)" : "rgba(255,255,255,0.9)",
      borderRadius: 24,
      padding: "48px 40px",
      textAlign: "center",
      marginBottom: 40,
      border: darkMode ? "1px solid rgba(59,130,246,0.3)" : "1px solid rgba(46,204,113,0.2)",
      boxShadow: darkMode ? "0 0 40px rgba(30,60,200,0.15)" : "0 20px 60px rgba(0,0,0,0.1)",
      animation: "fadeUp 0.8s ease 0.2s both",
      backdropFilter: "blur(20px)",
    },
    introTitle: {
      fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
      color: darkMode ? "#7dd3fc" : "#1a5c34",
      marginBottom: 16,
      animation: "pulse 3s infinite",
    },
    tabs: {
      display: "flex",
      gap: 12,
      marginBottom: 32,
      flexWrap: "wrap",
      justifyContent: "center",
    },
    tabBtn: (active, danger) => ({
      padding: "12px 28px",
      borderRadius: 50,
      border: "none",
      background: active
        ? (danger ? "linear-gradient(135deg, #dc2626, #b91c1c)" : darkMode ? "linear-gradient(135deg, #1e40af, #2563eb)" : "linear-gradient(135deg, #166534, #16a34a)")
        : darkMode ? "rgba(30,58,138,0.3)" : "rgba(22,101,52,0.1)",
      color: active ? "white" : (darkMode ? "#7dd3fc" : "#1a5c34"),
      cursor: "pointer",
      fontWeight: 700,
      fontSize: "1rem",
      transition: "all 0.3s ease",
      boxShadow: active ? "0 4px 20px rgba(0,0,0,0.3)" : "none",
      transform: active ? "scale(1.05)" : "scale(1)",
    }),
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
      gap: 28,
      marginBottom: 60,
    },
    card: (visible, danger) => ({
      background: darkMode ? "rgba(5,20,60,0.85)" : "rgba(255,255,255,0.95)",
      borderRadius: 20,
      overflow: "hidden",
      border: danger
        ? "2px solid rgba(220,38,38,0.4)"
        : darkMode ? "2px solid rgba(59,130,246,0.25)" : "2px solid rgba(46,204,113,0.2)",
      boxShadow: darkMode
        ? "0 10px 40px rgba(0,20,100,0.4)"
        : "0 10px 40px rgba(0,0,0,0.1)",
      transition: "all 0.4s cubic-bezier(0.175,0.885,0.32,1.275)",
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0) scale(1)" : "translateY(40px) scale(0.95)",
      backdropFilter: "blur(10px)",
      cursor: "pointer",
    }),
    cardBanner: (color, danger) => ({
      height: 130,
      background: danger
        ? `linear-gradient(135deg, #450a0a 0%, #7f1d1d 100%)`
        : darkMode
          ? `linear-gradient(135deg, ${color}33, ${color}55)`
          : `linear-gradient(135deg, ${color}22, ${color}44)`,
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "16px 20px",
      borderBottom: `2px solid ${color}55`,
    }),
    badge: (danger) => ({
      padding: "6px 16px",
      borderRadius: 20,
      background: danger ? "rgba(220,38,38,0.9)" : darkMode ? "rgba(30,64,175,0.9)" : "rgba(22,163,74,0.9)",
      color: "white",
      fontSize: "0.8rem",
      fontWeight: 700,
      backdropFilter: "blur(10px)",
    }),
    cardBody: {
      padding: "24px",
    },
    cardTitle: (danger) => ({
      fontSize: "1.3rem",
      fontWeight: "bold",
      color: danger ? "#ef4444" : (darkMode ? "#7dd3fc" : "#1a5c34"),
      marginBottom: 10,
      display: "flex",
      alignItems: "center",
      gap: 10,
    }),
    benefitsList: {
      listStyle: "none",
      padding: 0,
      margin: "12px 0",
    },
    benefitItem: {
      padding: "4px 0",
      fontSize: "0.88rem",
      color: darkMode ? "#9ecfff" : "#374151",
      display: "flex",
      alignItems: "flex-start",
      gap: 8,
      lineHeight: 1.5,
    },
    nutriRow: {
      display: "flex",
      gap: 10,
      marginTop: 14,
    },
    nutriBox: {
      flex: 1,
      background: darkMode ? "rgba(30,58,138,0.4)" : "rgba(240,253,244,0.8)",
      borderRadius: 10,
      padding: "10px 8px",
      textAlign: "center",
      border: darkMode ? "1px solid rgba(59,130,246,0.2)" : "1px solid rgba(46,204,113,0.2)",
    },
    weeklySection: {
      background: darkMode ? "rgba(5,15,50,0.9)" : "rgba(255,255,255,0.9)",
      borderRadius: 24,
      padding: "40px 32px",
      marginBottom: 60,
      border: darkMode ? "1px solid rgba(59,130,246,0.3)" : "1px solid rgba(46,204,113,0.2)",
      boxShadow: darkMode ? "0 0 60px rgba(20,60,200,0.2)" : "0 20px 60px rgba(0,0,0,0.08)",
      backdropFilter: "blur(20px)",
      animation: "fadeUp 0.6s ease both",
    },
    weekGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
      gap: 20,
      marginTop: 28,
    },
    dayCard: {
      background: darkMode ? "rgba(15,30,80,0.7)" : "rgba(240,253,244,0.8)",
      borderRadius: 16,
      padding: "20px",
      border: darkMode ? "1px solid rgba(59,130,246,0.2)" : "1px solid rgba(46,204,113,0.15)",
      transition: "transform 0.3s ease, box-shadow 0.3s ease",
    },
    mealRow: {
      marginBottom: 10,
      fontSize: "0.88rem",
      lineHeight: 1.6,
      color: darkMode ? "#a8d4ff" : "#374151",
    },
    mealLabel: {
      fontWeight: 700,
      color: darkMode ? "#60a5fa" : "#16a34a",
    },
    sectionTitle: {
      fontSize: "clamp(1.6rem, 3.5vw, 2.2rem)",
      fontWeight: "bold",
      textAlign: "center",
      color: darkMode ? "#7dd3fc" : "#1a5c34",
      marginBottom: 8,
    },
    toggleBtn: {
      display: "block",
      margin: "0 auto 20px",
      padding: "14px 36px",
      borderRadius: 50,
      border: "none",
      background: darkMode ? "linear-gradient(135deg, #1e3a8a, #2563eb)" : "linear-gradient(135deg, #166534, #16a34a)",
      color: "white",
      fontWeight: 700,
      fontSize: "1rem",
      cursor: "pointer",
      boxShadow: darkMode ? "0 0 30px rgba(37,99,235,0.5)" : "0 4px 20px rgba(22,163,74,0.4)",
      transition: "all 0.3s ease",
    },
    footer: {
      background: darkMode ? "linear-gradient(135deg, #020b18, #041230)" : "linear-gradient(135deg, #1a6b3c, #1a4d8a)",
      color: "white",
      textAlign: "center",
      padding: "48px 20px",
      borderRadius: "24px 24px 0 0",
      marginTop: 40,
    },
  };

  return (
    <div style={styles.app}>
      <style>{`
        @keyframes slideDown { from { transform: translateY(-60px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes fadeUp { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes heartbeat { 0%, 100% { transform: scale(1); } 15% { transform: scale(1.4); } 30% { transform: scale(1.1); } 45% { transform: scale(1.3); } }
        @keyframes pulse { 0%, 100% { text-shadow: 0 0 10px rgba(46,204,113,0.3); } 50% { text-shadow: 0 0 25px rgba(46,204,113,0.7), 0 0 40px rgba(52,152,219,0.4); } }
        @keyframes floatOrb { 0% { transform: translate(0,0); } 50% { transform: translate(80px, -100px); } 100% { transform: translate(0,0); } }
        @keyframes bluePulse { 0%, 100% { box-shadow: 0 0 20px rgba(59,130,246,0.4); } 50% { box-shadow: 0 0 50px rgba(59,130,246,0.9), 0 0 80px rgba(96,165,250,0.6); } }
        .food-card-hover:hover { transform: translateY(-12px) scale(1.03) !important; box-shadow: ${darkMode ? "0 20px 60px rgba(37,99,235,0.4), 0 0 40px rgba(59,130,246,0.3)" : "0 20px 60px rgba(0,0,0,0.2), 0 0 30px rgba(46,204,113,0.3)"} !important; }
        .day-card-hover:hover { transform: translateY(-6px); box-shadow: ${darkMode ? "0 10px 30px rgba(37,99,235,0.3)" : "0 10px 30px rgba(22,163,74,0.2)"}; }
        .btn-hover:hover { transform: scale(1.08); }
        ::-webkit-scrollbar { width: 8px; } ::-webkit-scrollbar-track { background: ${darkMode ? "#020b18" : "#f0f4f8"}; } ::-webkit-scrollbar-thumb { background: ${darkMode ? "#1e40af" : "#16a34a"}; border-radius: 4px; }
        ${darkMode ? `.orb { animation: floatOrb 18s infinite ease-in-out; } .night-glow { animation: bluePulse 2s infinite; }` : ""}
      `}</style>

      {/* Background orbs for dark mode */}
      {darkMode && (
        <>
          <div style={{ position: "fixed", top: "10%", left: "5%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(29,78,216,0.15) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0, animation: "floatOrb 20s infinite ease-in-out" }} />
          <div style={{ position: "fixed", bottom: "20%", right: "8%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0, animation: "floatOrb 25s infinite ease-in-out reverse" }} />
          <div style={{ position: "fixed", top: "50%", left: "50%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0, transform: "translate(-50%,-50%)", animation: "floatOrb 30s infinite ease-in-out" }} />
        </>
      )}

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <span style={{ fontSize: "3rem", animation: "heartbeat 2s infinite" }}>❤️</span>
            <h1 style={styles.logoTitle}>{t.title}</h1>
          </div>
          <div style={styles.controls}>
            <button
              className="btn-hover"
              style={styles.btn(lang === "ar")}
              onClick={() => setLang(lang === "en" ? "ar" : "en")}
            >
              {lang === "en" ? t.arabic : t.english}
            </button>
            <button
              className="btn-hover night-glow"
              style={styles.nightBtn}
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? "☀️" : "🌙"} {darkMode ? t.dayMode : t.nightMode}
            </button>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        {/* Intro */}
        <div style={styles.introCard}>
          <h2 style={styles.introTitle}>{t.subtitle}</h2>
          <p style={{ fontSize: "1.1rem", lineHeight: 1.8, maxWidth: 800, margin: "0 auto 20px", color: darkMode ? "#a8d4ff" : "#374151" }}>
            {t.intro}
          </p>
          <div style={{ fontSize: "5rem", animation: "heartbeat 1.8s infinite", display: "inline-block" }}>❤️</div>
        </div>

        {/* Filter Tabs */}
        <div style={styles.tabs}>
          {[["all", t.allFoods, false], ["healthy", t.healthyFoods, false], ["danger", t.harmfulFoods, true]].map(([val, label, danger]) => (
            <button key={val} className="btn-hover" style={styles.tabBtn(filter === val, danger)} onClick={() => setFilter(val)}>
              {val === "all" ? "🍽️" : val === "healthy" ? "💚" : "⚠️"} {label}
            </button>
          ))}
        </div>

        {/* Food Grid */}
        <div style={styles.grid}>
          {filteredFoods.map((food, idx) => {
            const danger = food.category === "danger";
            const visible = visibleCards.includes(foods.indexOf(food));
            const name = isAr ? food.nameAr : food.nameEn;
            const category = isAr ? food.categoryAr : food.categoryEn;
            const desc = isAr ? food.descAr : food.descEn;
            const benefits = isAr ? food.benefitsAr : food.benefitsEn;
            return (
              <div key={food.id} className="food-card-hover" style={styles.card(visible, danger)}>
                <div style={styles.cardBanner(food.color, danger)}>
                  <span style={{ fontSize: "4rem", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))", animation: "heartbeat 3s infinite" }}>{food.icon}</span>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
                    <span style={styles.badge(danger)}>{isAr ? (danger ? t.harmfulHeart : t.excellentHeart) : (danger ? t.harmfulHeart : t.excellentHeart)}</span>
                    <span style={{ ...styles.badge(false), background: "rgba(0,0,0,0.5)" }}>{category}</span>
                  </div>
                </div>
                <div style={styles.cardBody}>
                  <div style={styles.cardTitle(danger)}>
                    <span style={{ fontSize: "1.5rem" }}>{food.icon}</span>
                    {name}
                  </div>
                  <p style={{ fontSize: "0.9rem", color: darkMode ? "#9ecfff" : "#6b7280", marginBottom: 12 }}>{desc}</p>
                  <ul style={styles.benefitsList}>
                    {benefits.map((b, i) => (
                      <li key={i} style={styles.benefitItem}>
                        <span style={{ color: danger ? "#f87171" : "#34d399", flexShrink: 0 }}>{danger ? "⚠" : "✓"}</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div style={styles.nutriRow}>
                    <div style={styles.nutriBox}>
                      <div style={{ fontWeight: 800, fontSize: "1.1rem", color: darkMode ? "#60a5fa" : "#1a5c34" }}>{food.calories}</div>
                      <div style={{ fontSize: "0.75rem", color: darkMode ? "#7dd3fc" : "#6b7280" }}>{t.calories}</div>
                    </div>
                    <div style={styles.nutriBox}>
                      <div style={{ fontWeight: 800, fontSize: "1.1rem", color: danger ? "#f87171" : (darkMode ? "#34d399" : "#16a34a") }}>{food.grade}</div>
                      <div style={{ fontSize: "0.75rem", color: darkMode ? "#7dd3fc" : "#6b7280" }}>{t.grade}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Weekly Plan Toggle */}
        <button className="btn-hover" style={styles.toggleBtn} onClick={() => setShowWeekly(!showWeekly)}>
          {showWeekly ? "▲" : "▼"} {t.weeklyPlan}
        </button>

        {/* Weekly Diet Plan */}
        {showWeekly && (
          <div style={styles.weeklySection}>
            <h2 style={styles.sectionTitle}>📅 {t.weeklyPlan}</h2>
            <p style={{ textAlign: "center", color: darkMode ? "#93c5fd" : "#4b7c57", marginBottom: 8 }}>{t.weeklyDesc}</p>
            <div style={styles.weekGrid}>
              {weeklyPlan[lang].map((day, i) => (
                <div key={i} className="day-card-hover" style={styles.dayCard}>
                  <div style={{ fontWeight: 800, fontSize: "1.1rem", color: darkMode ? "#60a5fa" : "#1a5c34", marginBottom: 14, paddingBottom: 8, borderBottom: `2px solid ${darkMode ? "rgba(59,130,246,0.3)" : "rgba(22,163,74,0.2)"}` }}>
                    📅 {day.day}
                  </div>
                  {[["breakfast", t.breakfast, "🌅"], ["lunch", t.lunch, "☀️"], ["dinner", t.dinner, "🌙"], ["snack", t.snack, "🍎"]].map(([key, label, emoji]) => (
                    <div key={key} style={styles.mealRow}>
                      <span style={styles.mealLabel}>{emoji} {label}: </span>
                      {day[key]}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={{ fontSize: "3rem", animation: "heartbeat 1.8s infinite", marginBottom: 16 }}>❤️</div>
        <p style={{ fontSize: "1rem", opacity: 0.9, maxWidth: 600, margin: "0 auto" }}>
          {isAr ? "اعتنِ بقلبك — حياتك تستحق ذلك" : "Take care of your heart — your life depends on it"}
        </p>
      </footer>
    </div>
  );
}

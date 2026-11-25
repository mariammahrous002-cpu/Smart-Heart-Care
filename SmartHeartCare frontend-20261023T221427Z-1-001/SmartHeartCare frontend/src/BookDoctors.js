import { useEffect, useState } from "react";
import { apiFetch, getStoredAuth } from "./api";

const translations = {
  en: {
    dir: "ltr",
    title: "Distinguished Heart Doctors",
    subtitle: "A team of the best specialists in heart diseases to provide you with the best medical care",
    bookTitle: "Book Your Appointment",
    bookSubtitle: "Select a doctor and schedule your consultation",
    name: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    date: "Preferred Date",
    time: "Preferred Time",
    reason: "Reason for Visit",
    reasonPlaceholder: "Briefly describe your symptoms or reason...",
    submit: "Confirm Appointment",
    booking: "Booking...",
    consult: "Video Consult",
    call: "Call",
    selectDoctor: "Select Doctor",
    loadDoctorsError: "Unable to load doctors from the backend.",
    loginRequired: "Please sign in as a patient before booking an appointment.",
    appointmentFailed: "Unable to book this appointment. Choose a future weekday slot and try again.",
    nightMode: "Night Mode",
    lightMode: "Light Mode",
    arabic: "العربية",
    english: "English",
    doctors: [
      {
        name: "Dr. Sarah Johnson",
        title: "Cardiologist",
        desc: "Expert in diagnosing and treating heart and artery diseases, holding American Board certification in cardiology.",
      },
      {
        name: "Dr. Michael Chen",
        title: "Cardiac Surgeon",
        desc: "Specialized heart surgeon in precise operations, with over 15 years of experience in the medical field.",
      },
      {
        name: "Dr. Robert Williams",
        title: "Hypertension Specialist",
        desc: "Specialist in treating high blood pressure and artery diseases, following the latest treatment technologies.",
      },
    ],
    times: ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"],
  },
  ar: {
    dir: "rtl",
    title: "أطباء القلب المتميزون",
    subtitle: "فريق من أفضل المتخصصين في أمراض القلب لتزويدك بأفضل رعاية طبية",
    bookTitle: "احجز موعدك",
    bookSubtitle: "اختر طبيبًا وحدد موعد استشارتك",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    date: "التاريخ المفضل",
    time: "الوقت المفضل",
    reason: "سبب الزيارة",
    reasonPlaceholder: "صف باختصار أعراضك أو سبب زيارتك...",
    submit: "تأكيد الموعد",
    booking: "جار الحجز...",
    consult: "استشارة فيديو",
    call: "اتصال",
    selectDoctor: "اختر الطبيب",
    loadDoctorsError: "تعذر تحميل الأطباء من الخادم الخلفي.",
    loginRequired: "يرجى تسجيل الدخول كمريض قبل حجز موعد.",
    appointmentFailed: "تعذر حجز هذا الموعد. اختر موعداً مستقبلياً خلال أيام العمل وحاول مرة أخرى.",
    nightMode: "الوضع الليلي",
    lightMode: "الوضع النهاري",
    arabic: "العربية",
    english: "English",
    doctors: [
      {
        name: "د. سارة جونسون",
        title: "طبيبة قلب",
        desc: "خبيرة في تشخيص وعلاج أمراض القلب والشرايين، حاصلة على شهادة البورد الأمريكي في أمراض القلب.",
      },
      {
        name: "د. مايكل تشن",
        title: "جراح قلب",
        desc: "جراح قلب متخصص في العمليات الدقيقة، مع خبرة تزيد على 15 عامًا في المجال الطبي.",
      },
      {
        name: "د. روبرت ويليامز",
        title: "أخصائي ارتفاع ضغط الدم",
        desc: "متخصص في علاج ارتفاع ضغط الدم وأمراض الشرايين، يتبع أحدث تقنيات العلاج.",
      },
    ],
    times: ["09:00 ص", "10:00 ص", "11:00 ص", "01:00 م", "02:00 م", "03:00 م", "04:00 م"],
  },
};

function DoctorIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 80, height: 80 }}>
      <circle cx="40" cy="28" r="16" fill="rgba(255,255,255,0.25)" />
      <path d="M14 68c0-14.36 11.64-26 26-26h0c14.36 0 26 11.64 26 26" fill="rgba(255,255,255,0.2)" />
      <circle cx="40" cy="28" r="10" fill="rgba(255,255,255,0.5)" />
      <path d="M30 56h20M40 50v12M35 50h10" stroke="rgba(255,255,255,0.8)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function App() {
  const [lang, setLang] = useState("en");
  const [night, setNight] = useState(true);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", date: "", time: "", reason: "" });
  const [submitted, setSubmitted] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [doctorError, setDoctorError] = useState("");
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
  const [isBooking, setIsBooking] = useState(false);

  const t = translations[lang];
  const timeValues = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];
  const timeOptions = timeValues.map((value, i) => ({ value, label: t.times[i] || value }));
  const fallbackDoctors = t.doctors.map((doc) => ({
    id: null,
    name: doc.name,
    title: doc.title,
    desc: doc.desc,
  }));
  const displayDoctors = doctors.length > 0 ? doctors : fallbackDoctors;
  const selectedDoctor = selected === null ? null : displayDoctors[selected];

  useEffect(() => {
    let mounted = true;

    const loadDoctors = async () => {
      setIsLoadingDoctors(true);
      try {
        const data = await apiFetch("/api/Doctors");
        if (!mounted) return;

        setDoctors((data || []).map((doctor) => ({
          id: doctor.id,
          name: doctor.name,
          title: doctor.specialization || (lang === "ar" ? "طبيب قلب" : "Cardiologist"),
          desc: [
            doctor.availabilityStatus ? `${lang === "ar" ? "الحالة" : "Status"}: ${doctor.availabilityStatus}` : "",
            doctor.licenseNumber ? `${lang === "ar" ? "الترخيص" : "License"}: ${doctor.licenseNumber}` : "",
            doctor.email ? `${lang === "ar" ? "البريد" : "Email"}: ${doctor.email}` : "",
          ].filter(Boolean).join(" | "),
          phone: doctor.phone,
        })));
        setDoctorError("");
      } catch (error) {
        if (!mounted) return;
        setDoctors([]);
        setDoctorError(error.status === 401 ? t.loginRequired : (error.message || t.loadDoctorsError));
      } finally {
        if (mounted) setIsLoadingDoctors(false);
      }
    };

    loadDoctors();
    return () => {
      mounted = false;
    };
  }, [lang, t.loadDoctorsError, t.loginRequired]);

  const theme = {
    bg: night ? "#0d1b2a" : "#f0f4f8",
    cardBg: night ? "#112240" : "#ffffff",
    doctorCardBg: night ? "#1a3a6b" : "#2563eb",
    doctorCardTop: night ? "#1e4d8c" : "#3b82f6",
    text: night ? "#e2e8f0" : "#1e293b",
    subtext: night ? "#94a3b8" : "#475569",
    accent: "#3b82f6",
    accentGreen: "#10b981",
    inputBg: night ? "#0d2447" : "#f8fafc",
    inputBorder: night ? "#1e4d8c" : "#cbd5e1",
    inputText: night ? "#e2e8f0" : "#1e293b",
    headerBg: night ? "rgba(13,27,42,0.95)" : "rgba(240,244,248,0.95)",
    shadow: night ? "0 8px 32px rgba(0,0,0,0.4)" : "0 8px 32px rgba(0,0,0,0.1)",
    selectedBorder: "#3b82f6",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selected === null || !selectedDoctor) return;

    if (!getStoredAuth()?.token || !selectedDoctor.id) {
      setDoctorError(t.loginRequired);
      return;
    }

    const selectedSlot = `${form.date}T${form.time}:00Z`;
    const appDate = new Date(selectedSlot);
    if (Number.isNaN(appDate.getTime())) {
      setDoctorError(t.appointmentFailed);
      return;
    }

    setIsBooking(true);
    setDoctorError("");
    try {
      await apiFetch("/api/Appointments", {
        method: "POST",
        body: {
          doctorId: selectedDoctor.id,
          appDate: selectedSlot,
        },
      });
      setSubmitted(true);
    } catch (error) {
      setDoctorError(error.message || t.appointmentFailed);
    } finally {
      setIsBooking(false);
    }
  };

  const styles = {
    root: {
      minHeight: "100vh",
      background: theme.bg,
      color: theme.text,
      fontFamily: lang === "ar" ? "'Noto Sans Arabic', 'Segoe UI', sans-serif" : "'DM Sans', 'Segoe UI', sans-serif",
      direction: t.dir,
      transition: "all 0.3s ease",
    },
    header: {
      position: "sticky",
      top: 0,
      zIndex: 100,
      background: theme.headerBg,
      backdropFilter: "blur(12px)",
      borderBottom: `1px solid ${night ? "#1e3a5f" : "#e2e8f0"}`,
      padding: "0.75rem 2rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexDirection: t.dir === "rtl" ? "row" : "row",
    },
    logo: {
      display: "flex",
      alignItems: "center",
      gap: "0.75rem",
      fontWeight: 700,
      fontSize: "1.25rem",
      color: theme.accent,
    },
    headerButtons: {
      display: "flex",
      gap: "0.75rem",
      alignItems: "center",
    },
    btn: (bg, color = "#fff") => ({
      padding: "0.45rem 1.1rem",
      borderRadius: "9999px",
      border: "none",
      background: bg,
      color,
      fontWeight: 600,
      fontSize: "0.85rem",
      cursor: "pointer",
      transition: "all 0.2s",
      display: "flex",
      alignItems: "center",
      gap: "0.4rem",
      fontFamily: "inherit",
    }),
    hero: {
      padding: "3.5rem 2rem 2rem",
      maxWidth: 1100,
      margin: "0 auto",
    },
    heroTitle: {
      fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
      fontWeight: 800,
      marginBottom: "0.5rem",
      background: "linear-gradient(135deg, #60a5fa, #3b82f6, #1d4ed8)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    },
    heroSub: {
      color: theme.subtext,
      fontSize: "1rem",
      maxWidth: 600,
      lineHeight: 1.6,
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
      gap: "1.5rem",
      maxWidth: 1100,
      margin: "2rem auto",
      padding: "0 2rem",
    },
    doctorCard: (isSelected) => ({
      borderRadius: "1.2rem",
      overflow: "hidden",
      background: theme.cardBg,
      boxShadow: isSelected ? `0 0 0 3px ${theme.selectedBorder}, ${theme.shadow}` : theme.shadow,
      cursor: "pointer",
      transition: "all 0.25s ease",
      transform: isSelected ? "translateY(-4px)" : "none",
      border: `2px solid ${isSelected ? theme.selectedBorder : "transparent"}`,
    }),
    doctorTop: {
      background: `linear-gradient(135deg, ${theme.doctorCardTop}, ${theme.doctorCardBg})`,
      padding: "2rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: 160,
      position: "relative",
    },
    iconCircle: {
      width: 110,
      height: 110,
      borderRadius: "50%",
      background: "rgba(255,255,255,0.15)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    doctorBody: {
      padding: "1.25rem 1.5rem 1.5rem",
    },
    doctorName: {
      fontSize: "1.15rem",
      fontWeight: 700,
      color: theme.accent,
      marginBottom: "0.2rem",
    },
    doctorTitle: {
      fontSize: "0.9rem",
      fontWeight: 600,
      color: "#10b981",
      marginBottom: "0.75rem",
    },
    doctorDesc: {
      fontSize: "0.88rem",
      color: theme.subtext,
      lineHeight: 1.6,
      marginBottom: "1.25rem",
    },
    cardBtns: {
      display: "flex",
      gap: "0.75rem",
    },
    formSection: {
      maxWidth: 700,
      margin: "0 auto 4rem",
      padding: "0 2rem",
    },
    formCard: {
      background: theme.cardBg,
      borderRadius: "1.4rem",
      padding: "2.5rem",
      boxShadow: theme.shadow,
      border: `1px solid ${night ? "#1e3a5f" : "#e2e8f0"}`,
    },
    formTitle: {
      fontSize: "1.5rem",
      fontWeight: 800,
      marginBottom: "0.25rem",
      color: theme.accent,
    },
    formSub: {
      color: theme.subtext,
      fontSize: "0.9rem",
      marginBottom: "1.75rem",
    },
    inputGroup: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "1rem",
      marginBottom: "1rem",
    },
    label: {
      display: "block",
      fontSize: "0.82rem",
      fontWeight: 600,
      color: theme.subtext,
      marginBottom: "0.35rem",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
    },
    input: {
      width: "100%",
      padding: "0.7rem 1rem",
      borderRadius: "0.75rem",
      border: `1.5px solid ${theme.inputBorder}`,
      background: theme.inputBg,
      color: theme.inputText,
      fontSize: "0.95rem",
      outline: "none",
      transition: "border-color 0.2s",
      boxSizing: "border-box",
      fontFamily: "inherit",
    },
    textarea: {
      width: "100%",
      padding: "0.7rem 1rem",
      borderRadius: "0.75rem",
      border: `1.5px solid ${theme.inputBorder}`,
      background: theme.inputBg,
      color: theme.inputText,
      fontSize: "0.95rem",
      outline: "none",
      resize: "vertical",
      minHeight: 90,
      fontFamily: "inherit",
      boxSizing: "border-box",
    },
    select: {
      width: "100%",
      padding: "0.7rem 1rem",
      borderRadius: "0.75rem",
      border: `1.5px solid ${theme.inputBorder}`,
      background: theme.inputBg,
      color: theme.inputText,
      fontSize: "0.95rem",
      outline: "none",
      fontFamily: "inherit",
      boxSizing: "border-box",
    },
    submitBtn: {
      width: "100%",
      padding: "0.9rem",
      borderRadius: "0.85rem",
      border: "none",
      background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
      color: "#fff",
      fontWeight: 700,
      fontSize: "1rem",
      cursor: "pointer",
      marginTop: "1.5rem",
      transition: "transform 0.2s, box-shadow 0.2s",
      fontFamily: "inherit",
      boxShadow: "0 4px 16px rgba(59,130,246,0.4)",
    },
    successBox: {
      textAlign: "center",
      padding: "3rem 2rem",
    },
    successIcon: {
      fontSize: "3.5rem",
      marginBottom: "1rem",
    },
    successTitle: {
      fontSize: "1.6rem",
      fontWeight: 800,
      color: "#10b981",
      marginBottom: "0.5rem",
    },
    successText: {
      color: theme.subtext,
    },
    pulseRing: {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: 130,
      height: 130,
      borderRadius: "50%",
      border: "2px solid rgba(255,255,255,0.15)",
      animation: "pulse 2s ease-in-out infinite",
    },
  };

  return (
    <div style={styles.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&family=Noto+Sans+Arabic:wght@400;600;700;800&display=swap');
        @keyframes pulse { 0%,100%{transform:translate(-50%,-50%) scale(1);opacity:.6} 50%{transform:translate(-50%,-50%) scale(1.15);opacity:.2} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { margin: 0; }
        input:focus, select:focus, textarea:focus { border-color: #3b82f6 !important; }
        .doctor-card:hover { transform: translateY(-6px) !important; }
        .submit-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(59,130,246,0.5) !important; }
        .hdr-btn:hover { opacity: 0.85; }
        .consult-btn:hover, .call-btn:hover { opacity: 0.85; transform: translateY(-1px); }
      `}</style>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logo}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M16 4C9.4 4 4 9.4 4 16s5.4 12 12 12 12-5.4 12-12S22.6 4 16 4z" fill="#3b82f6" opacity="0.2" />
            <path d="M16 8l2 6h6l-4.8 3.6 1.8 6L16 20l-5 3.6 1.8-6L8 14h6z" fill="#3b82f6" />
          </svg>
          {lang === "ar" ? "عيادة القلب" : "HeartCare"}
        </div>
        <div style={styles.headerButtons}>
          <button
            className="hdr-btn"
            style={styles.btn(night ? "#1e3a5f" : "#e0eaff", night ? "#60a5fa" : "#1d4ed8")}
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
          >
            {lang === "en" ? "🌐 العربية" : "🌐 English"}
          </button>
          <button
            className="hdr-btn"
            style={styles.btn(night ? "#1e4d8c" : "#1e3a5f", "#fff")}
            onClick={() => setNight(!night)}
          >
            {night ? "☀️ " + t.lightMode : "🌙 " + t.nightMode}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section style={styles.hero}>
        <h1 style={styles.heroTitle}>{t.title}</h1>
        <p style={styles.heroSub}>{t.subtitle}</p>
      </section>

      {/* Doctor Cards */}
      <div style={styles.grid}>
        {isLoadingDoctors && (
          <div style={{ color: theme.subtext, gridColumn: "1 / -1", textAlign: "center", fontWeight: 700 }}>
            {lang === "ar" ? "جار تحميل الأطباء..." : "Loading doctors..."}
          </div>
        )}
        {doctorError && (
          <div style={{ color: "#ef4444", gridColumn: "1 / -1", textAlign: "center", fontWeight: 700 }}>
            {doctorError}
          </div>
        )}
        {displayDoctors.map((doc, i) => (
          <div
            key={i}
            className="doctor-card"
            style={styles.doctorCard(selected === i)}
            onClick={() => setSelected(i)}
          >
            <div style={styles.doctorTop}>
              <div style={styles.pulseRing} />
              <div style={styles.iconCircle}>
                <DoctorIcon />
              </div>
            </div>
            <div style={styles.doctorBody}>
              <div style={styles.doctorName}>{doc.name}</div>
              <div style={styles.doctorTitle}>{doc.title}</div>
              <div style={styles.doctorDesc}>{doc.desc}</div>
              <div style={styles.cardBtns}>
                <button
                  className="consult-btn"
                  style={styles.btn("linear-gradient(135deg,#3b82f6,#1d4ed8)")}
                  onClick={(e) => { e.stopPropagation(); setSelected(i); }}
                >
                  📹 {t.consult}
                </button>
                <button
                  className="call-btn"
                  style={styles.btn("transparent", "#10b981")}
                  onClick={(e) => e.stopPropagation()}
                >
                  📞 {t.call}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Form */}
      <section style={styles.formSection}>
        <div style={styles.formCard}>
          {submitted ? (
            <div style={styles.successBox}>
              <div style={styles.successIcon}>✅</div>
              <div style={styles.successTitle}>{lang === "ar" ? "تم تأكيد الموعد!" : "Appointment Confirmed!"}</div>
              <div style={styles.successText}>
                {lang === "ar"
                  ? `تم حجز موعدك مع ${selectedDoctor?.name}. سنتواصل معك قريبًا.`
                  : `Your appointment with ${selectedDoctor?.name} has been booked. We'll contact you shortly.`}
              </div>
              <button
                style={{ ...styles.submitBtn, marginTop: "2rem", width: "auto", padding: "0.7rem 2rem" }}
                onClick={() => { setSubmitted(false); setForm({ name: "", email: "", phone: "", date: "", time: "", reason: "" }); setSelected(null); }}
              >
                {lang === "ar" ? "حجز موعد آخر" : "Book Another"}
              </button>
            </div>
          ) : (
            <>
              <div style={styles.formTitle}>{t.bookTitle}</div>
              <div style={styles.formSub}>{t.bookSubtitle}</div>

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "1rem" }}>
                  <label style={styles.label}>{t.selectDoctor}</label>
                  <select
                    style={styles.select}
                    value={selected ?? ""}
                    onChange={(e) => setSelected(e.target.value === "" ? null : parseInt(e.target.value))}
                    required
                  >
                    <option value="">{lang === "ar" ? "-- اختر طبيبًا --" : "-- Choose a Doctor --"}</option>
                    {displayDoctors.map((d, i) => (
                      <option key={i} value={i}>{d.name} – {d.title}</option>
                    ))}
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <div>
                    <label style={styles.label}>{t.name}</label>
                    <input style={styles.input} required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div>
                    <label style={styles.label}>{t.phone}</label>
                    <input style={styles.input} type="tel" required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>

                <div style={{ marginBottom: "1rem" }}>
                  <label style={styles.label}>{t.email}</label>
                  <input style={styles.input} type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>

                <div style={styles.inputGroup}>
                  <div>
                    <label style={styles.label}>{t.date}</label>
                    <input style={styles.input} type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                  </div>
                  <div>
                    <label style={styles.label}>{t.time}</label>
                    <select style={styles.select} required value={form.time} onChange={e => setForm({ ...form, time: e.target.value })}>
                      <option value="">{lang === "ar" ? "-- اختر الوقت --" : "-- Select Time --"}</option>
                      {timeOptions.map((tm) => <option key={tm.value} value={tm.value}>{tm.label}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: "0.5rem" }}>
                  <label style={styles.label}>{t.reason}</label>
                  <textarea style={styles.textarea} placeholder={t.reasonPlaceholder} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
                </div>

                {doctorError && (
                  <div style={{ color: "#ef4444", fontWeight: 700, fontSize: "0.9rem", marginTop: "0.75rem" }}>
                    {doctorError}
                  </div>
                )}
                <button type="submit" disabled={isBooking} className="submit-btn" style={{ ...styles.submitBtn, opacity: isBooking ? 0.75 : 1 }}>
                  ❤️ {isBooking ? t.booking : t.submit}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

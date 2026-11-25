import { useState, useEffect } from "react";
import { apiFetch, getStoredAuth } from "./api";

const translations = {
  en: {
    dir: "ltr",
    title: "BLOOD",
    titleSpan: "HELP 🩸",
    donate: "Donate",
    buy: "Buy",
    bloodGroup: "Blood Group",
    donateBlood: "Donate Blood",
    buyBlood: "Buy Blood",
    name: "Name",
    email: "Email",
    phone: "Phone",
    location: "Location",
    message: "Message (Optional)",
    messagePlaceholder: "I'm available for donation.",
    submit: "Submit",
    placeOrder: "Place Order",
    units: "Units",
    urgencyLevel: "Urgency Level",
    normal: "Normal",
    urgent: "Urgent",
    emergency: "Emergency",
    deliveryLocation: "Delivery Location",
    deliveryPlaceholder: "Hospital or Address",
    notes: "Notes (Optional)",
    notesPlaceholder: "Patient name, contact...",
    namePlaceholderDonate: "John Doe",
    emailPlaceholderDonate: "john@example.com",
    phonePlaceholderDonate: "+20 1149161886",
    locationPlaceholder: "City, State",
    namePlaceholderBuy: "Jane Smith",
    emailPlaceholderBuy: "jane@example.com",
    phonePlaceholderBuy: "+1 (555) 987-6543",
    nightMode: "Night Mode",
    dayMode: "Day Mode",
    arabic: "عربي",
    english: "English",
    h24: "(24h)",
    h6: "(6h)",
    h1: "(1h)",
    authRequired: "Please sign in before publishing a blood request.",
    submitSuccess: "Blood request published for all registered users.",
    submitError: "Unable to publish the blood request.",
    confirmDonate: (d) =>
      `✅ BLOOD DONATION SUBMITTED\n\nName: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone}\nLocation: ${d.location}\nBlood Group: ${d.blood}\n\nMessage:\n${d.message}\n\nWe will contact you within 2 hours.`,
    confirmBuy: (d) =>
      `✅ BLOOD ORDER CONFIRMED!\n\nName: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone}\nBlood Group: ${d.blood}\nUnits: ${d.units}\nUrgency: ${d.urgency}\nDelivery Location: ${d.location}\n\nNotes:\n${d.notes}`,
    urgencyLabels: { normal: "Normal (24h)", urgent: "Urgent (6h)", emergency: "Emergency (1h)" },
  },
  ar: {
    dir: "rtl",
    title: "مساعدة",
    titleSpan: "الدم 🩸",
    donate: "تبرع",
    buy: "اطلب",
    bloodGroup: "فصيلة الدم",
    donateBlood: "تبرع بالدم",
    buyBlood: "اطلب دماً",
    name: "الاسم",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    location: "الموقع",
    message: "رسالة (اختياري)",
    messagePlaceholder: "أنا متاح للتبرع.",
    submit: "إرسال",
    placeOrder: "تأكيد الطلب",
    units: "الوحدات",
    urgencyLevel: "مستوى الإلحاح",
    normal: "عادي",
    urgent: "عاجل",
    emergency: "طارئ",
    deliveryLocation: "موقع التسليم",
    deliveryPlaceholder: "المستشفى أو العنوان",
    notes: "ملاحظات (اختياري)",
    notesPlaceholder: "اسم المريض، التواصل...",
    namePlaceholderDonate: "أحمد محمد",
    emailPlaceholderDonate: "ahmed@example.com",
    phonePlaceholderDonate: "+20 100 000 0000",
    locationPlaceholder: "المدينة، المحافظة",
    namePlaceholderBuy: "فاطمة علي",
    emailPlaceholderBuy: "fatma@example.com",
    phonePlaceholderBuy: "+20 101 000 0000",
    nightMode: "الوضع الليلي",
    dayMode: "الوضع النهاري",
    arabic: "عربي",
    english: "English",
    h24: "(٢٤ س)",
    h6: "(٦ س)",
    h1: "(١ س)",
    authRequired: "يرجى تسجيل الدخول قبل نشر طلب الدم.",
    submitSuccess: "تم نشر طلب الدم لكل المستخدمين المسجلين.",
    submitError: "تعذر نشر طلب الدم.",
    confirmDonate: (d) =>
      `✅ تم إرسال التبرع\n\nالاسم: ${d.name}\nالبريد: ${d.email}\nالهاتف: ${d.phone}\nالموقع: ${d.location}\nفصيلة الدم: ${d.blood}\n\nرسالة:\n${d.message}\n\nسنتواصل معك خلال ساعتين.`,
    confirmBuy: (d) =>
      `✅ تم تأكيد الطلب!\n\nالاسم: ${d.name}\nالبريد: ${d.email}\nالهاتف: ${d.phone}\nفصيلة الدم: ${d.blood}\nالوحدات: ${d.units}\nالإلحاح: ${d.urgency}\nموقع التسليم: ${d.location}\n\nملاحظات:\n${d.notes}`,
    urgencyLabels: { normal: "عادي (٢٤ س)", urgent: "عاجل (٦ س)", emergency: "طارئ (١ س)" },
  },
};

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function Blood() {
  const [lang, setLang] = useState("en");
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState("donate");
  const [blood, setBlood] = useState("A+");
  const [urgency, setUrgency] = useState("normal");
  const [mounted, setMounted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    setMounted(true);
  }, []);

  // Donate form state
  const [donateForm, setDonateForm] = useState({ name: "", email: "", phone: "", location: "", message: "" });
  const [buyForm, setBuyForm] = useState({ name: "", email: "", phone: "", units: "2", location: "", notes: "" });

  const handleDonate = async (e) => {
    e.preventDefault();
    if (!getStoredAuth()?.token) return alert(t.authRequired);
    setIsSubmitting(true);
    try {
      await apiFetch("/api/BloodRequests", {
        method: "POST",
        body: {
          type: "Donate",
          bloodGroup: blood,
          name: donateForm.name,
          email: donateForm.email,
          phone: donateForm.phone,
          location: donateForm.location,
          message: donateForm.message,
        },
      });
      alert(`${t.confirmDonate({ ...donateForm, blood })}\n\n${t.submitSuccess}`);
      setDonateForm({ name: "", email: "", phone: "", location: "", message: "" });
    } catch (error) {
      alert(error.message || t.submitError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBuy = async (e) => {
    e.preventDefault();
    if (!getStoredAuth()?.token) return alert(t.authRequired);
    setIsSubmitting(true);
    try {
      await apiFetch("/api/BloodRequests", {
        method: "POST",
        body: {
          type: "Need",
          bloodGroup: blood,
          name: buyForm.name,
          email: buyForm.email,
          phone: buyForm.phone,
          location: buyForm.location,
          units: Number(buyForm.units),
          urgency: t.urgencyLabels[urgency],
          message: buyForm.notes,
        },
      });
      alert(`${t.confirmBuy({ ...buyForm, blood, urgency: t.urgencyLabels[urgency] })}\n\n${t.submitSuccess}`);
      setBuyForm({ name: "", email: "", phone: "", units: "2", location: "", notes: "" });
    } catch (error) {
      alert(error.message || t.submitError);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Styles ---
  const c = {
    bg: dark ? "#0a0f1e" : "#f0f7ff",
    card: dark ? "#0d1a35" : "#ffffff",
    cardBorder: dark ? "#1a3a6e" : "#e0eeff",
    header: dark
      ? "linear-gradient(135deg, #050d20, #0a1e4a)"
      : "linear-gradient(135deg, #2a6ab8, #1a4e8c)",
    text: dark ? "#c8deff" : "#1a2a4a",
    subtext: dark ? "#7aafee" : "#444",
    accent: dark ? "#3a7fe0" : "#2a6ab8",
    accentLight: dark ? "#1a3a6e" : "#e0eeff",
    inputBg: dark ? "#0a1530" : "#f5faff",
    inputBorder: dark ? "#1e3d7a" : "#b8d8ff",
    circleBase: dark ? "#0d1e40" : "#d0e8ff",
    circleText: dark ? "#7aafee" : "#1a4e8c",
    circleBorder: dark ? "#1e3d7a" : "#2a6ab8",
    circleSelected: dark ? "#1e4080" : "#2a6ab8",
    circleSelectedText: "#ffffff",
    btnDonate: "linear-gradient(135deg, #3a7bd5, #0d4a96)",
    btnBuy: "linear-gradient(135deg, #5ea8e8, #2a6ab8)",
  };

  const styles = {
    body: {
      background: c.bg,
      minHeight: "100vh",
      padding: "30px 20px",
      fontFamily: "'Segoe UI', Tahoma, sans-serif",
      transition: "all 0.4s ease",
      direction: t.dir,
    },
    header: {
      background: c.header,
      borderRadius: "20px",
      padding: "20px 30px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "40px",
      boxShadow: dark ? "0 4px 30px rgba(0,80,255,0.15)" : "0 4px 20px rgba(0,0,0,0.1)",
      flexWrap: "wrap",
      gap: "15px",
      animation: mounted ? "slideDown 0.6s ease" : "none",
    },
    logo: {
      fontSize: "2rem",
      fontWeight: 800,
      color: "#fff",
      letterSpacing: "-0.5px",
    },
    logoSpan: { color: "#6dbaff" },
    controls: { display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" },
    iconBtn: {
      background: "rgba(255,255,255,0.15)",
      border: "none",
      color: "#fff",
      padding: "10px 18px",
      borderRadius: "25px",
      cursor: "pointer",
      fontWeight: 600,
      fontSize: "0.95rem",
      transition: "all 0.3s ease",
      backdropFilter: "blur(4px)",
    },
    tabBtn: (active) => ({
      background: active ? "#fff" : "rgba(255,255,255,0.15)",
      border: "none",
      color: active ? "#1a4e8c" : "#fff",
      padding: "10px 22px",
      borderRadius: "25px",
      fontWeight: 700,
      fontSize: "1rem",
      cursor: "pointer",
      transition: "all 0.3s ease",
      boxShadow: active ? "0 4px 12px rgba(0,0,0,0.2)" : "none",
    }),
    card: {
      background: c.card,
      borderRadius: "20px",
      border: `1px solid ${c.cardBorder}`,
      boxShadow: dark ? "0 4px 30px rgba(0,50,200,0.08)" : "0 6px 20px rgba(0,0,0,0.07)",
      padding: "35px",
      marginBottom: "30px",
      transition: "all 0.4s ease",
      animation: mounted ? "fadeUp 0.5s ease" : "none",
    },
    sectionTitle: {
      fontSize: "1.3rem",
      fontWeight: 700,
      color: c.accent,
      marginBottom: "20px",
    },
    circleGroup: {
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: "15px",
    },
    circle: (selected, extra = {}) => ({
      width: "72px",
      height: "72px",
      borderRadius: "50%",
      background: selected ? c.circleSelected : (extra.bg || c.circleBase),
      color: selected ? c.circleSelectedText : (extra.color || c.circleText),
      border: `3px solid ${selected ? "#6dbaff" : c.circleBorder}`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "1rem",
      fontWeight: 700,
      cursor: "pointer",
      transition: "all 0.25s ease",
      transform: selected ? "scale(1.18)" : "scale(1)",
      boxShadow: selected ? "0 0 0 4px rgba(109,186,255,0.3), 0 6px 20px rgba(42,106,184,0.3)" : "none",
      textAlign: "center",
      lineHeight: 1.2,
    }),
    formRow: { display: "flex", gap: "20px", marginBottom: "20px", flexWrap: "wrap" },
    formGroup: { flex: 1, minWidth: "200px" },
    label: { display: "block", fontWeight: 600, color: c.text, marginBottom: "8px", fontSize: "0.95rem" },
    input: {
      width: "100%",
      padding: "12px 16px",
      border: `2px solid ${c.inputBorder}`,
      borderRadius: "12px",
      fontSize: "1rem",
      background: c.inputBg,
      color: c.text,
      transition: "all 0.3s ease",
      outline: "none",
    },
    textarea: {
      width: "100%",
      padding: "12px 16px",
      border: `2px solid ${c.inputBorder}`,
      borderRadius: "12px",
      fontSize: "1rem",
      background: c.inputBg,
      color: c.text,
      minHeight: "110px",
      resize: "vertical",
      transition: "all 0.3s ease",
      outline: "none",
    },
    btn: (gradient) => ({
      width: "100%",
      padding: "16px",
      background: gradient,
      color: "#fff",
      border: "none",
      borderRadius: "14px",
      fontSize: "1.2rem",
      fontWeight: 700,
      cursor: "pointer",
      marginTop: "15px",
      transition: "all 0.3s ease",
      letterSpacing: "0.5px",
    }),
    h2: {
      fontSize: "2rem",
      fontWeight: 800,
      color: c.accent,
      textAlign: "center",
      marginBottom: "30px",
    },
  };

  const keyframes = `
    @keyframes slideDown { from { opacity:0; transform:translateY(-30px);} to { opacity:1; transform:translateY(0);} }
    @keyframes fadeUp { from { opacity:0; transform:translateY(20px);} to { opacity:1; transform:translateY(0);} }
    @keyframes pulse { 0%,100%{transform:scale(1);} 50%{transform:scale(1.05);} }
    @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
    @keyframes glow { 0%,100%{box-shadow:0 0 5px rgba(109,186,255,0.3);} 50%{box-shadow:0 0 20px rgba(109,186,255,0.7);} }
    .btn-animate:hover { transform:translateY(-3px) !important; box-shadow:0 10px 25px rgba(42,106,184,0.4) !important; }
    .circle-hover:hover { transform:scale(1.12) !important; }
    input:focus, textarea:focus, select:focus { box-shadow:0 0 0 3px rgba(42,106,184,0.25); }
    .icon-btn-hover:hover { background:rgba(255,255,255,0.3) !important; transform:scale(1.05); }
  `;

  const urgencyOptions = [
    { value: "normal", label: t.normal, sub: t.h24, bg: dark ? "#0a1e3d" : "#b8d8ff", color: dark ? "#7aafee" : "#1a4e8c" },
    { value: "urgent", label: t.urgent, sub: t.h6, bg: dark ? "#1a1a00" : "#ffe4a0", color: dark ? "#ffcc44" : "#7a5500" },
    { value: "emergency", label: t.emergency, sub: t.h1, bg: dark ? "#1e0a0a" : "#ffb8b8", color: dark ? "#ff6666" : "#800000" },
  ];

  return (
    <div style={styles.body}>
      <style>{keyframes}</style>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logo}>
          {t.title}<span style={styles.logoSpan}>{t.titleSpan}</span>
        </div>
        <div style={styles.controls}>
          <button
            className="icon-btn-hover"
            style={styles.iconBtn}
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
          >
            {lang === "en" ? t.arabic : t.english}
          </button>
          <button
            className="icon-btn-hover"
            style={styles.iconBtn}
            onClick={() => setDark(!dark)}
          >
            {dark ? (lang === "ar" ? "🌞 نهاري" : "🌞 Day") : (lang === "ar" ? "🌙 ليلي" : "🌙 Night")}
          </button>
          <button style={styles.tabBtn(tab === "donate")} onClick={() => setTab("donate")}>{t.donate}</button>
          <button style={styles.tabBtn(tab === "buy")} onClick={() => setTab("buy")}>{t.buy}</button>
        </div>
      </header>

      <div style={{ maxWidth: "900px", margin: "0 auto" }}>

        {/* Blood Group Card */}
        <div style={styles.card}>
          <div style={styles.sectionTitle}>🩸 {t.bloodGroup}</div>
          <div style={styles.circleGroup}>
            {bloodTypes.map((b) => (
              <div
                key={b}
                className="circle-hover"
                style={styles.circle(blood === b)}
                onClick={() => setBlood(b)}
              >
                {b}
              </div>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div style={styles.card}>
          <h2 style={styles.h2}>{tab === "donate" ? t.donateBlood : t.buyBlood}</h2>

          {tab === "donate" ? (
            <form onSubmit={handleDonate}>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t.name}</label>
                  <input style={styles.input} placeholder={t.namePlaceholderDonate} required
                    value={donateForm.name} onChange={e => setDonateForm({ ...donateForm, name: e.target.value })} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t.email}</label>
                  <input style={styles.input} type="email" placeholder={t.emailPlaceholderDonate} required
                    value={donateForm.email} onChange={e => setDonateForm({ ...donateForm, email: e.target.value })} />
                </div>
              </div>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t.phone}</label>
                  <input style={styles.input} type="tel" placeholder={t.phonePlaceholderDonate} required
                    value={donateForm.phone} onChange={e => setDonateForm({ ...donateForm, phone: e.target.value })} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t.location}</label>
                  <input style={styles.input} placeholder={t.locationPlaceholder} required
                    value={donateForm.location} onChange={e => setDonateForm({ ...donateForm, location: e.target.value })} />
                </div>
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={styles.label}>{t.message}</label>
                <textarea style={styles.textarea} placeholder={t.messagePlaceholder}
                  value={donateForm.message} onChange={e => setDonateForm({ ...donateForm, message: e.target.value })} />
              </div>
              <button className="btn-animate" type="submit" disabled={isSubmitting} style={{ ...styles.btn(c.btnDonate), opacity: isSubmitting ? 0.75 : 1 }}>{t.submit}</button>
            </form>
          ) : (
            <form onSubmit={handleBuy}>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t.name}</label>
                  <input style={styles.input} placeholder={t.namePlaceholderBuy} required
                    value={buyForm.name} onChange={e => setBuyForm({ ...buyForm, name: e.target.value })} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t.email}</label>
                  <input style={styles.input} type="email" placeholder={t.emailPlaceholderBuy} required
                    value={buyForm.email} onChange={e => setBuyForm({ ...buyForm, email: e.target.value })} />
                </div>
              </div>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t.phone}</label>
                  <input style={styles.input} type="tel" placeholder={t.phonePlaceholderBuy} required
                    value={buyForm.phone} onChange={e => setBuyForm({ ...buyForm, phone: e.target.value })} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t.units}</label>
                  <select style={styles.input} value={buyForm.units}
                    onChange={e => setBuyForm({ ...buyForm, units: e.target.value })}>
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              </div>

              {/* Urgency */}
              <div style={{ ...styles.card, background: c.accentLight, margin: "0 0 20px", padding: "25px" }}>
                <div style={styles.sectionTitle}>⚡ {t.urgencyLevel}</div>
                <div style={styles.circleGroup}>
                  {urgencyOptions.map((u) => (
                    <div
                      key={u.value}
                      className="circle-hover"
                      style={{ ...styles.circle(urgency === u.value, { bg: u.bg, color: u.color }), width: "80px", height: "80px" }}
                      onClick={() => setUrgency(u.value)}
                    >
                      <span style={{ fontSize: "0.9rem" }}>{u.label}</span>
                      <span style={{ fontSize: "0.72rem", opacity: 0.85 }}>{u.sub}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={styles.label}>{t.deliveryLocation}</label>
                <input style={styles.input} placeholder={t.deliveryPlaceholder} required
                  value={buyForm.location} onChange={e => setBuyForm({ ...buyForm, location: e.target.value })} />
              </div>
              <div style={{ marginBottom: "10px" }}>
                <label style={styles.label}>{t.notes}</label>
                <textarea style={styles.textarea} placeholder={t.notesPlaceholder}
                  value={buyForm.notes} onChange={e => setBuyForm({ ...buyForm, notes: e.target.value })} />
              </div>
              <button className="btn-animate" type="submit" disabled={isSubmitting} style={{ ...styles.btn(c.btnBuy), opacity: isSubmitting ? 0.75 : 1 }}>{t.placeOrder}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

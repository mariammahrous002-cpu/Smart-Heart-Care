 import { useState } from "react";
 import { useNavigate } from "react-router-dom";
 import { apiFetch, clearAuth, storeAuth } from "./api";

const DoctorIllustration = () => (
  <img
    src="/assets/login-doctor.jpeg"
    alt="Doctor in a clinic"
    style={{
      width: "100%",
      height: "100%",
      display: "block",
      objectFit: "contain",
      background: "#cfeefa",
      borderRadius: 24
    }}
  />
);

// ─── Translations ─────────────────────────────────────────────────────────────
const T = {
  en: {
    logoSub: "Smart Care",
    s1: "doses administered", s2: "certified doctors", s3: "connected hospitals",
    badge: "🏅 Trusted Healthcare Platform",
    tab_login: "Login", tab_reg: "Register",
    lTitle: "Welcome back 👋", lSub: "Log in to continue your care journey",
    emailL: "Email", passL: "Password", forgot: "Forgot password?", loginBtn: "Login",
    or: "Or continue with", googleBtn: "Continue with Google",
    rTitle: "Create Account ✨", rSub: "Join the Heart Smart Care community",
    roleL: "Registering as", patient: "Patient", doctor: "Doctor",
    fullName: "Full Name",
    drName: "Doctor Name", licenseL: "Medical License", specL: "Specialization", specPh: "e.g. Cardiology",
    confirmL: "Confirm Password", createBtn: "Create Account",
    rsTitle: "Reset Password 🔑", rsSub: "Enter your email and choose a new password",
    newPassL: "New Password", confirmNewPassL: "Confirm New Password",
    sendBtn: "Reset Password", backLogin: "← Back to Login",
    fillAll: "Please fill all fields", noMatch: "Passwords do not match",
    minPass: "Password must be at least 8 characters.",
    drOk: "✅ Doctor logged in successfully!",
    ptOk: "✅ Patient logged in successfully!",
    badCreds: "❌ Invalid email or password",
    regOk: "✅ Account created! Welcome",
    resetOk: "✅ Password reset successfully!",
    googleSoon: "Add REACT_APP_GOOGLE_CLIENT_ID to enable Google sign-in.",
    loginFailed: "Unable to sign in. Please check the backend is running.",
    registerFailed: "Unable to create the account. Please check the backend is running.",
  },
  ar: {
    logoSub: "الرعاية الذكية",
    s1: "جرعة تم إعطاؤها", s2: "طبيب معتمد", s3: "مستشفى متصل",
    badge: "🏅 منصة رعاية صحية موثوقة",
    tab_login: "تسجيل الدخول", tab_reg: "إنشاء حساب",
    lTitle: "أهلاً بعودتك 👋", lSub: "سجّل دخولك لمتابعة رحلتك الصحية",
    emailL: "البريد الإلكتروني", passL: "كلمة المرور", forgot: "نسيت كلمة المرور؟", loginBtn: "دخول",
    or: "أو استمر بـ", googleBtn: "الدخول بـ Google",
    rTitle: "إنشاء حساب ✨", rSub: "انضم إلى مجتمع Heart Smart Care",
    roleL: "أسجّل بصفتي", patient: "مريض", doctor: "طبيب",
    fullName: "الاسم الكامل",
    drName: "اسم الطبيب", licenseL: "رقم الترخيص الطبي", specL: "التخصص", specPh: "مثال: أمراض القلب",
    confirmL: "تأكيد كلمة المرور", createBtn: "إنشاء الحساب",
    rsTitle: "استعادة كلمة المرور 🔑", rsSub: "أدخل بريدك وكلمة مرور جديدة",
    newPassL: "كلمة المرور الجديدة", confirmNewPassL: "تأكيد كلمة المرور الجديدة",
    sendBtn: "تغيير كلمة المرور", backLogin: "→ العودة لتسجيل الدخول",
    fillAll: "يرجى ملء جميع الحقول", noMatch: "كلمتا المرور غير متطابقتين",
    minPass: "يجب ألا تقل كلمة المرور عن 8 أحرف.",
    drOk: "✅ تم تسجيل دخول الطبيب بنجاح!",
    ptOk: "✅ تم تسجيل دخول المريض بنجاح!",
    badCreds: "❌ البريد أو كلمة المرور غير صحيحة",
    regOk: "✅ تم إنشاء الحساب! مرحباً",
    resetOk: "✅ تم تغيير كلمة المرور بنجاح!",
    googleSoon: "أضف REACT_APP_GOOGLE_CLIENT_ID لتفعيل الدخول بـ Google",
    loginFailed: "تعذر تسجيل الدخول. تأكد من تشغيل الخادم الخلفي.",
    registerFailed: "تعذر إنشاء الحساب. تأكد من تشغيل الخادم الخلفي.",
  },
};

// ─── Google SVG ───────────────────────────────────────────────────────────────
const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.2l6.7-6.7C35.7 2.4 30.2 0 24 0 14.8 0 7 5.4 3 13.3l7.8 6.1C12.7 13.2 17.9 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17z" />
    <path fill="#FBBC05" d="M10.8 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.1.8-4.6L2.5 13.3A24 24 0 0 0 0 24c0 3.8.9 7.4 2.5 10.6l8.3-6z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.1 0-11.3-3.8-13.2-9.1l-7.8 6.1C7 42.6 14.8 48 24 48z" />
  </svg>
);

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

function loadGoogleIdentityScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) return resolve(window.google);
    const existing = document.querySelector("script[data-google-identity]");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google), { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.dataset.googleIdentity = "true";
    script.onload = () => resolve(window.google);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

// ─── Toast Component ──────────────────────────────────────────────────────────
const Toast = ({ msg, type, onDone }) => {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  setTimeout(() => { setVisible(false); onDone(); }, 3000);
  return (
    <div style={{
      position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)",
      padding: "12px 24px", borderRadius: 14, fontWeight: 700, fontSize: 14,
      color: "white", zIndex: 9999, whiteSpace: "nowrap",
      background: type === "s" ? "#14b8a6" : "#ef4444",
      boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
      animation: "toastIn .35s cubic-bezier(.16,1,.3,1)",
    }}>
      {msg}
    </div>
  );
};

// ─── Input Field ──────────────────────────────────────────────────────────────
const Field = ({ label, type = "text", value, onChange, placeholder, dark }) => (
  <div style={{ marginBottom: 14 }}>
    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: dark ? "#94a3b8" : "#334155", marginBottom: 6 }}>
      {label}
    </label>
    <input
      type={type} value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: "100%", padding: "11px 14px",
        border: `1.5px solid ${dark ? "#1e3050" : "#e2e8f0"}`,
        borderRadius: 11, fontSize: 14, outline: "none",
        background: dark ? "#0f1e35" : "#f8fafc",
        color: dark ? "#e2e8f0" : "#0f172a",
        fontFamily: "inherit", transition: "border-color .2s",
      }}
      onFocus={e => { e.target.style.borderColor = "#0ea5e9"; e.target.style.boxShadow = "0 0 0 3px rgba(14,165,233,.12)"; }}
      onBlur={e => { e.target.style.borderColor = dark ? "#1e3050" : "#e2e8f0"; e.target.style.boxShadow = "none"; }}
    />
  </div>
);

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function  Login() {

  const [dark, setDark] = useState(false);
  const [lang, setLang] = useState("en");
  const [panel, setPanel] = useState("login"); // login | register | reset
  const [role, setRole] = useState("patient");
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  // Form fields
  const [lEmail, setLEmail] = useState("");
  const [lPass, setLPass] = useState("");
  const [pName, setPName] = useState("");
  const [dName, setDName] = useState("");
  const [dLic, setDLic] = useState("");
  const [dSpec, setDSpec] = useState("");
  const [rEmail, setREmail] = useState("");
  const [rPass, setRPass] = useState("");
  const [rConf, setRConf] = useState("");
  const [rsEmail, setRsEmail] = useState("");
  const [rsPass, setRsPass] = useState("");
  const [rsConf, setRsConf] = useState("");

  const t = k => T[lang][k] || k;
  const isAr = lang === "ar";

  const showToast = (msg, type = "s") => setToast({ msg, type });

  const doLogin = async () => {
    const email = lEmail.trim();
    const password = lPass.trim();
    if (!email || !password) return showToast(t("fillAll"), "e");

    setIsSubmitting(true);
    try {
      clearAuth();
      const auth = await apiFetch("/api/Auth/login", {
        method: "POST",
        skipAuth: true,
        body: { email, password },
      });

      storeAuth(auth);
      showToast(auth?.role === "Doctor" ? t("drOk") : t("ptOk"));
      setTimeout(() => navigate(auth?.role === "Doctor" ? "/DoctorDashboard" : "/SmartHeartCare"), 700);
    } catch (error) {
      showToast(error.message || t("loginFailed") || t("badCreds"), "e");
    } finally {
      setIsSubmitting(false);
    }
  };

  const doRegister = async () => {
    const isDoctor = role === "doctor";
    const name = isDoctor ? dName : pName;
    const email = rEmail.trim();
    const password = rPass.trim();
    const confirmPassword = rConf.trim();
    if (!name || !email || !password || !confirmPassword) return showToast(t("fillAll"), "e");
    if (isDoctor && (!dLic.trim() || !dSpec.trim())) return showToast(t("fillAll"), "e");
    if (password.length < 8) return showToast(t("minPass"), "e");
    if (password !== confirmPassword) return showToast(t("noMatch"), "e");

    setIsSubmitting(true);
    try {
      await apiFetch("/api/Auth/register", {
        method: "POST",
        skipAuth: true,
        body: {
          fullName: name.trim(),
          email,
          password,
          role: isDoctor ? "Doctor" : "Patient",
          specialization: isDoctor ? dSpec.trim() : undefined,
          licenseNumber: isDoctor ? dLic.trim() : undefined,
          availabilityStatus: isDoctor ? "Available" : undefined,
        },
      });

      const auth = await apiFetch("/api/Auth/login", {
        method: "POST",
        skipAuth: true,
        body: { email, password },
      });

      storeAuth(auth);
      showToast(`${t("regOk")}, ${name}! 🎉`);
      setTimeout(() => navigate(auth?.role === "Doctor" ? "/DoctorDashboard" : "/SmartHeartCare"), 700);
    } catch (error) {
      showToast(error.message || t("registerFailed"), "e");
    } finally {
      setIsSubmitting(false);
    }
  };
 

  const doReset = async () => {
    const email = rsEmail.trim();
    const newPassword = rsPass.trim();
    const confirmNewPassword = rsConf.trim();
    if (!email || !newPassword || !confirmNewPassword) return showToast(t("fillAll"), "e");
    if (newPassword.length < 8) return showToast(t("minPass"), "e");
    if (newPassword !== confirmNewPassword) return showToast(t("noMatch"), "e");

    setIsSubmitting(true);
    try {
      await apiFetch("/api/Auth/reset-password", {
        method: "POST",
        skipAuth: true,
        body: { email, newPassword, confirmNewPassword },
      });
      showToast(t("resetOk"));
      setLEmail(email);
      setLPass("");
      setPanel("login");
    } catch (error) {
      showToast(error.message || t("loginFailed"), "e");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    if (!GOOGLE_CLIENT_ID) return showToast(t("googleSoon"), "e");

    setIsSubmitting(true);
    try {
      const google = await loadGoogleIdentityScript();
      const token = await new Promise((resolve, reject) => {
        const client = google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: "openid email profile",
          callback: (response) => {
            if (response?.access_token) resolve(response.access_token);
            else reject(new Error("Google sign-in was cancelled."));
          },
        });
        client.requestAccessToken({ prompt: "select_account" });
      });

      const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!profileResponse.ok) throw new Error("Unable to read Google profile.");
      const googleProfile = await profileResponse.json();
      const isDoctor = panel === "register" && role === "doctor";
      if (isDoctor && (!dLic.trim() || !dSpec.trim())) return showToast(t("fillAll"), "e");

      const auth = await apiFetch("/api/Auth/google", {
        method: "POST",
        skipAuth: true,
        body: {
          email: googleProfile.email,
          fullName: googleProfile.name || googleProfile.email,
          googleId: googleProfile.sub,
          role: isDoctor ? "Doctor" : "Patient",
          specialization: isDoctor ? dSpec.trim() : undefined,
          licenseNumber: isDoctor ? dLic.trim() : undefined,
        },
      });

      clearAuth();
      storeAuth(auth);
      showToast(auth?.role === "Doctor" ? t("drOk") : t("ptOk"));
      setTimeout(() => navigate(auth?.role === "Doctor" ? "/DoctorDashboard" : "/SmartHeartCare"), 700);
    } catch (error) {
      showToast(error.message || t("googleSoon"), "e");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Shared styles
  const bg = dark ? "#0b1120" : "#eef4ff";
  const cardBg = dark ? "#131c2e" : "#ffffff";
  const textPrimary = dark ? "#e2e8f0" : "#0f172a";
  const textSecondary = dark ? "#94a3b8" : "#475569";
  const borderColor = dark ? "#1e3050" : "#e2e8f0";
  const tabBg = dark ? "#0f1e35" : "#f1f5f9";

  const btnStyle = {
    width: "100%", padding: "13px", border: "none", borderRadius: 11,
    fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
    marginTop: 6, letterSpacing: ".2px", color: "white",
    background: "linear-gradient(135deg, #0ea5e9, #14b8a6)",
    transition: "all .25s",
  };

  const roleBtn = (r, label) => (
    <button
      type="button"
      key={r}
      onClick={() => setRole(r)}
      style={{
        flex: 1,
        padding: "10px 6px",
        border: `1.5px solid ${role === r ? "#0ea5e9" : borderColor}`,
        borderRadius: 11,
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        textAlign: "center",
        fontFamily: "inherit",
        transition: "all .2s",
        background: role === r ? (dark ? "#0c2d4a" : "#e0f2fe") : (dark ? "#0f1e35" : "#f8fafc"),
        color: role === r ? "#0ea5e9" : textSecondary,
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{
      fontFamily: isAr ? "'Cairo', 'Segoe UI', sans-serif" : "'Poppins', 'Segoe UI', sans-serif",
      direction: isAr ? "rtl" : "ltr",
      background: bg, minHeight: "100vh",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 16, transition: "background .3s",
      backgroundImage: dark
        ? "radial-gradient(circle at 20% 20%,rgba(14,165,233,.06) 0%,transparent 50%),radial-gradient(circle at 80% 80%,rgba(16,185,129,.06) 0%,transparent 50%)"
        : "radial-gradient(circle at 20% 20%,rgba(14,165,233,.1) 0%,transparent 50%),radial-gradient(circle at 80% 80%,rgba(16,185,129,.08) 0%,transparent 50%)",
    }}>

      {/* ── CSS keyframes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Poppins:wght@400;500;600;700&display=swap');
        @keyframes rise { from{opacity:0;transform:translateY(36px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(-14px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        @keyframes panelIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; margin:0; padding:0; }
        input::placeholder { opacity: .55; }
      `}</style>

      {/* ── Toast */}
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      {/* ── Top Bar */}
      <div style={{ position: "fixed", top: 16, right: 16, display: "flex", gap: 8, zIndex: 100 }}>
        {[
          { label: isAr ? "🌐 English" : "🌐 العربية", action: () => setLang(isAr ? "en" : "ar") },
          { label: dark ? "☀️ Light" : "🌙 Dark", action: () => setDark(d => !d) },
        ].map(b => (
          <button key={b.label} onClick={b.action} style={{
            padding: "7px 16px", borderRadius: 20, border: `1.5px solid ${borderColor}`,
            background: cardBg, color: textSecondary, fontSize: 13, fontWeight: 600,
            cursor: "pointer", fontFamily: "inherit", transition: "all .2s",
          }}>
            {b.label}
          </button>
        ))}
      </div>

      {/* ── Card */}
      <div style={{
        background: cardBg, borderRadius: 28, width: "100%", maxWidth: 920,
        display: "flex", overflow: "hidden", minHeight: 600,
        boxShadow: dark ? "0 30px 80px rgba(0,0,0,.55)" : "0 30px 80px rgba(14,165,233,.15)",
        border: `1px solid ${borderColor}`, animation: "rise .7s cubic-bezier(.16,1,.3,1) both",
        transition: "background .3s, border .3s",
        flexDirection: window.innerWidth < 680 ? "column" : "row",
      }}>

        {/* ── Left Panel */}
        <div style={{
          width: window.innerWidth < 680 ? "100%" : "42%",
          background: dark
            ? "linear-gradient(160deg,#062540 0%,#083b4d 100%)"
            : "linear-gradient(160deg,#0f4c81 0%,#0f766e 100%)",
          padding: "36px 28px", display: "flex", flexDirection: "column", gap: 20,
          position: "relative", overflow: "hidden",
        }}>
          {/* decorative circles */}
          <div style={{ position: "absolute", top: -60, right: -60, width: 220, height: 220, borderRadius: "50%", background: "rgba(255,255,255,.05)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -40, left: -40, width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,.04)", pointerEvents: "none" }} />

          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 18, fontWeight: 700, color: "white", position: "relative", zIndex: 1 }}>
            <div style={{ width: 42, height: 42, background: "rgba(255,255,255,.18)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, border: "1.5px solid rgba(255,255,255,.25)" }}>
              🩺
            </div>
            <span>Heart <span style={{ color: "#7dd3fc" }}>{t("logoSub")}</span></span>
          </div>

          {/* Doctor illustration */}
          <div style={{
            flex: 1, borderRadius: 20, overflow: "hidden", position: "relative",
            minHeight: 240, border: "2px solid rgba(255,255,255,.2)",
            background: "rgba(255,255,255,.06)", display: "flex", alignItems: "center",
          }}>
            <DoctorIllustration />
            <div style={{
              position: "absolute", bottom: 12, left: 12, right: 12,
              background: "rgba(255,255,255,.15)", backdropFilter: "blur(10px)",
              borderRadius: 12, padding: "10px 14px",
              border: "1px solid rgba(255,255,255,.2)",
              color: "white", fontSize: 12, fontWeight: 600, textAlign: "center",
            }}>
              {t("badge")}
            </div>
          </div>

          {/* Stats */}
          <div style={{
            background: "rgba(255,255,255,.12)", backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,.15)", borderRadius: 16,
            padding: "14px 16px", display: "flex", flexDirection: "column", gap: 9,
          }}>
            {[
              { icon: "💉", val: "5.7M", key: "s1" },
              { icon: "👨‍⚕️", val: "12K", key: "s2" },
              { icon: "🏥", val: "450", key: "s3" },
            ].map(s => (
              <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 10, color: "white", fontSize: 13, fontWeight: 500 }}>
                <div style={{ width: 30, height: 30, background: "rgba(255,255,255,.2)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>
                  {s.icon}
                </div>
                <span><span style={{ color: "#7dd3fc", fontWeight: 700 }}>{s.val}</span> {t(s.key)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right Panel */}
        <div style={{ flex: 1, padding: "36px 42px", display: "flex", flexDirection: "column", justifyContent: "center", overflowY: "auto", background: cardBg, transition: "background .3s" }}>

          {/* Tabs */}
          {panel !== "reset" && (
            <div style={{ display: "flex", gap: 4, background: tabBg, borderRadius: 14, padding: 4, marginBottom: 24, width: "fit-content", transition: "background .3s" }}>
              {["login", "register"].map(p => (
                <button key={p} onClick={() => setPanel(p)} style={{
                  padding: "9px 24px", borderRadius: 10, fontSize: 14, fontWeight: 600,
                  cursor: "pointer", border: "none", fontFamily: "inherit", transition: "all .25s",
                  background: panel === p ? "#0ea5e9" : "transparent",
                  color: panel === p ? "white" : textSecondary,
                  boxShadow: panel === p ? "0 4px 12px rgba(14,165,233,.35)" : "none",
                }}>
                  {p === "login" ? t("tab_login") : t("tab_reg")}
                </button>
              ))}
            </div>
          )}

          {/* ── LOGIN */}
          {panel === "login" && (
            <div key="login" style={{ animation: "panelIn .35s ease" }}>
              <h2 style={{ fontSize: 23, fontWeight: 700, color: textPrimary, marginBottom: 3 }}>{t("lTitle")}</h2>
              <p style={{ fontSize: 13.5, color: textSecondary, marginBottom: 20 }}>{t("lSub")}</p>
              <Field label={t("emailL")} type="email" value={lEmail} onChange={setLEmail} placeholder="example@example.com" dark={dark} />
              <Field label={t("passL")} type="password" value={lPass} onChange={setLPass} placeholder="••••••••" dark={dark} />
              <div style={{ textAlign: isAr ? "left" : "right", marginTop: -6, marginBottom: 12 }}>
                <a href="#reset-password" onClick={e => { e.preventDefault(); setPanel("reset"); }} style={{ fontSize: 13, color: "#0ea5e9", textDecoration: "none", fontWeight: 600 }}>
                  {t("forgot")}
                </a>
              </div>
              <button onClick={doLogin} disabled={isSubmitting} style={{ ...btnStyle, opacity: isSubmitting ? 0.75 : 1 }}
                onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 24px rgba(14,165,233,.4)"; }}
                onMouseLeave={e => { e.target.style.transform = "none"; e.target.style.boxShadow = "none"; }}>
                {t("loginBtn")}
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "14px 0", color: textSecondary, fontSize: 13 }}>
                <div style={{ flex: 1, height: 1, background: borderColor }} />
                <span>{t("or")}</span>
                <div style={{ flex: 1, height: 1, background: borderColor }} />
              </div>
              <button onClick={handleGoogle} disabled={isSubmitting} style={{
                width: "100%", padding: 11, background: cardBg, border: `1.5px solid ${borderColor}`,
                borderRadius: 11, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                color: textSecondary, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all .22s",
                opacity: isSubmitting ? 0.75 : 1,
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#0ea5e9"; e.currentTarget.style.color = "#0ea5e9"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = borderColor; e.currentTarget.style.color = textSecondary; }}>
                <GoogleIcon /> {t("googleBtn")}
              </button>
            </div>
          )}

          {/* ── REGISTER */}
          {panel === "register" && (
            <div key="register" style={{ animation: "panelIn .35s ease" }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: textPrimary, marginBottom: 3 }}>{t("rTitle")}</h2>
              <p style={{ fontSize: 13.5, color: textSecondary, marginBottom: 18 }}>{t("rSub")}</p>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: dark ? "#94a3b8" : "#334155", marginBottom: 6 }}>{t("roleL")}</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {roleBtn("patient", t("patient"))}
                  {roleBtn("doctor", t("doctor"))}
                </div>
              </div>
              {role === "doctor" ? (<>
                <Field label={t("drName")} value={dName} onChange={setDName} placeholder={isAr ? "د. الاسم الكامل" : "Dr. Full Name"} dark={dark} />
                <Field label={t("licenseL")} value={dLic} onChange={setDLic} placeholder={isAr ? "رقم الترخيص" : "License Number"} dark={dark} />
                <Field label={t("specL")} value={dSpec} onChange={setDSpec} placeholder={t("specPh")} dark={dark} />
              </>) : (
                <Field label={t("fullName")} value={pName} onChange={setPName} placeholder={isAr ? "اسمك الكامل" : "Your full name"} dark={dark} />
              )}
              <Field label={t("emailL")} type="email" value={rEmail} onChange={setREmail} placeholder="example@example.com" dark={dark} />
              <Field label={t("passL")} type="password" value={rPass} onChange={setRPass} placeholder="••••••••" dark={dark} />
              <Field label={t("confirmL")} type="password" value={rConf} onChange={setRConf} placeholder="••••••••" dark={dark} />
              <button onClick={doRegister} disabled={isSubmitting} style={{ ...btnStyle, opacity: isSubmitting ? 0.75 : 1 }}
                onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 24px rgba(14,165,233,.4)"; }}
                onMouseLeave={e => { e.target.style.transform = "none"; e.target.style.boxShadow = "none"; }}>
                {t("createBtn")}
              </button>
            </div>
          )}

          {/* ── RESET */}
          {panel === "reset" && (
            <div key="reset" style={{ animation: "panelIn .35s ease" }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: textPrimary, marginBottom: 3 }}>{t("rsTitle")}</h2>
              <p style={{ fontSize: 13.5, color: textSecondary, marginBottom: 20 }}>{t("rsSub")}</p>
              <Field label={t("emailL")} type="email" value={rsEmail} onChange={setRsEmail} placeholder="example@example.com" dark={dark} />
              <Field label={t("newPassL")} type="password" value={rsPass} onChange={setRsPass} placeholder="••••••••" dark={dark} />
              <Field label={t("confirmNewPassL")} type="password" value={rsConf} onChange={setRsConf} placeholder="••••••••" dark={dark} />
              <button onClick={doReset} disabled={isSubmitting} style={{ ...btnStyle, opacity: isSubmitting ? 0.75 : 1 }}
                onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 24px rgba(14,165,233,.4)"; }}
                onMouseLeave={e => { e.target.style.transform = "none"; e.target.style.boxShadow = "none"; }}>
                {t("sendBtn")}
              </button>
              <div style={{ textAlign: "center", marginTop: 14 }}>
                <a href="#login" onClick={e => { e.preventDefault(); setPanel("login"); }} style={{ fontSize: 13, color: "#0ea5e9", textDecoration: "none", fontWeight: 600 }}>
                  {t("backLogin")}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

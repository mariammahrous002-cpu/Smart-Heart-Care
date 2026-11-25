import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch, clearAuth, getStoredAuth } from "./api";

const T = {
  en: {
    title: "Doctor Dashboard",
    subtitle: "Search by patient name or ID to review their full care record.",
    searchPlaceholder: "Patient name, email, Patient ID, or User ID",
    search: "Search",
    signOut: "Sign out",
    empty: "Enter a patient name or ID to load profile data.",
    notDoctor: "Please sign in as a doctor to view this dashboard.",
    loading: "Loading...",
    overview: "Overview",
    profile: "Patient Profile",
    appointments: "Appointments",
    medications: "Medications",
    vitals: "Vitals",
    tests: "Medical Tests",
    plans: "Health Plans",
    bloodRequests: "Blood Requests",
    patientBlood: "Patient Blood Activity",
    deleteBlood: "Delete Blood Request",
    deleteConfirm: "Delete this blood request after donation was fulfilled?",
    noData: "No records found.",
    lang: "العربية",
    mode: "Night mode",
    day: "Day mode",
  },
  ar: {
    title: "لوحة الطبيب",
    subtitle: "ابحث باسم المريض أو رقمه لعرض ملفه الطبي الكامل.",
    searchPlaceholder: "اسم المريض أو البريد أو رقم المريض أو رقم المستخدم",
    search: "بحث",
    signOut: "تسجيل الخروج",
    empty: "أدخل اسم المريض أو رقمه لعرض بيانات الملف.",
    notDoctor: "يرجى تسجيل الدخول كطبيب لعرض هذه اللوحة.",
    loading: "جار التحميل...",
    overview: "الملخص",
    profile: "ملف المريض",
    appointments: "المواعيد",
    medications: "الأدوية",
    vitals: "القياسات الحيوية",
    tests: "التحاليل الطبية",
    plans: "خطط الرعاية",
    bloodRequests: "طلبات الدم",
    patientBlood: "نشاط الدم للمريض",
    deleteBlood: "حذف طلب الدم",
    deleteConfirm: "هل تريد حذف طلب الدم بعد اكتمال التبرع؟",
    noData: "لا توجد سجلات.",
    lang: "English",
    mode: "الوضع الليلي",
    day: "الوضع النهاري",
  },
};

const formatDate = (value) => value ? new Date(value).toLocaleString() : "-";

function Stat({ label, value }) {
  return (
    <div className="dd-stat">
      <span>{label}</span>
      <strong>{value ?? 0}</strong>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="dd-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function EmptyRows({ text }) {
  return <div className="dd-empty-row">{text}</div>;
}

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const [lang, setLang] = useState("en");
  const [dark, setDark] = useState(true);
  const [summary, setSummary] = useState(null);
  const [bloodRequests, setBloodRequests] = useState([]);
  const [patientData, setPatientData] = useState(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const t = T[lang];
  const auth = useMemo(() => getStoredAuth(), []);
  const isDoctor = auth?.role === "Doctor";

  useEffect(() => {
    if (!isDoctor) return;
    let mounted = true;
    Promise.all([
      apiFetch("/api/Dashboard/doctor"),
      apiFetch("/api/BloodRequests"),
    ])
      .then(([dashboard, requests]) => {
        if (mounted) {
          setSummary(dashboard);
          setBloodRequests(requests || []);
        }
      })
      .catch((err) => { if (mounted) setError(err.message || t.notDoctor); });
    return () => { mounted = false; };
  }, [isDoctor, t.notDoctor]);

  const searchPatient = async () => {
    if (!query.trim()) return;
    setStatus("loading");
    setError("");
    try {
      const data = await apiFetch(`/api/Dashboard/doctor/patient?query=${encodeURIComponent(query.trim())}`);
      setPatientData(data);
    } catch (err) {
      setPatientData(null);
      setError(err.message || t.noData);
    } finally {
      setStatus("");
    }
  };

  const deleteBloodRequest = async (id) => {
    if (!window.confirm(t.deleteConfirm)) return;
    setError("");
    try {
      await apiFetch(`/api/BloodRequests/${id}`, { method: "DELETE" });
      setBloodRequests((items) => items.filter((item) => item.id !== id));
      setPatientData((data) => data ? {
        ...data,
        bloodRequests: (data.bloodRequests || []).filter((item) => item.id !== id)
      } : data);
    } catch (err) {
      setError(err.message || t.noData);
    }
  };

  const signOut = () => {
    clearAuth();
    navigate("/Login");
  };

  if (!isDoctor) {
    return (
      <div className={`dd-app${dark ? " dark" : ""}`} dir={lang === "ar" ? "rtl" : "ltr"}>
        <style>{CSS}</style>
        <div className="dd-guard">
          <h1>{t.notDoctor}</h1>
          <button onClick={() => navigate("/Login")}>{t.signOut}</button>
        </div>
      </div>
    );
  }

  const profile = patientData?.profile;
  const patientSummary = patientData?.summary;

  return (
    <div className={`dd-app${dark ? " dark" : ""}`} dir={lang === "ar" ? "rtl" : "ltr"}>
      <style>{CSS}</style>
      <header className="dd-header">
        <div>
          <p>{auth?.fullName || summary?.doctorName}</p>
          <h1>{t.title}</h1>
          <span>{t.subtitle}</span>
        </div>
        <div className="dd-actions">
          <button onClick={() => setLang(lang === "en" ? "ar" : "en")}>{t.lang}</button>
          <button onClick={() => setDark(!dark)}>{dark ? t.day : t.mode}</button>
          <button onClick={signOut}>{t.signOut}</button>
        </div>
      </header>

      <main className="dd-main">
        <section className="dd-toolbar">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") searchPatient(); }}
            placeholder={t.searchPlaceholder}
          />
          <button onClick={searchPatient} disabled={status === "loading"}>{status === "loading" ? t.loading : t.search}</button>
        </section>

        {error && <div className="dd-error">{error}</div>}

        <section className="dd-stats">
          <Stat label="Patients" value={summary?.totalPatients} />
          <Stat label="Today" value={summary?.todayAppointments} />
          <Stat label="Upcoming" value={summary?.upcomingAppointments} />
          <Stat label="Pending" value={summary?.pendingAppointments} />
          <Stat label="Alerts" value={summary?.unhandledEmergencyAlerts} />
          <Stat label="Blood" value={bloodRequests.length} />
        </section>

        <Section title={t.bloodRequests}>
          <div className="dd-list">
            {bloodRequests.length ? bloodRequests.slice(0, 8).map((item) => (
              <div className="dd-row dd-row-action" key={item.id}>
                <strong>{item.type === "Donate" ? "Donor" : "Need"} · {item.bloodGroup}</strong>
                <span>{item.name} · {item.location}</span>
                <small>{item.phone}</small>
                <button className="dd-delete-btn" onClick={() => deleteBloodRequest(item.id)}>{t.deleteBlood}</button>
              </div>
            )) : <EmptyRows text={t.noData} />}
          </div>
        </Section>

        {!patientData && <div className="dd-empty">{t.empty}</div>}

        {patientData && (
          <>
            <Section title={t.profile}>
              <div className="dd-profile">
                <div><span>ID</span><strong>{profile?.id}</strong></div>
                <div><span>User ID</span><strong>{profile?.userId}</strong></div>
                <div><span>Name</span><strong>{profile?.name}</strong></div>
                <div><span>Email</span><strong>{profile?.email || "-"}</strong></div>
                <div><span>Phone</span><strong>{profile?.phone || "-"}</strong></div>
                <div><span>Birth date</span><strong>{profile?.birthDate ? new Date(profile.birthDate).toLocaleDateString() : "-"}</strong></div>
                <div><span>Blood type</span><strong>{profile?.bloodType || "-"}</strong></div>
              </div>
            </Section>

            <section className="dd-stats patient">
              <Stat label="Upcoming" value={patientSummary?.upcomingAppointments} />
              <Stat label="Medications" value={patientSummary?.activeMedications} />
              <Stat label="Vitals" value={patientSummary?.totalVitalsLogs} />
              <Stat label="Risk" value={patientSummary?.latestVitalsRiskLevel || "Normal"} />
            </section>

            <Section title={t.appointments}>
              <div className="dd-list">
                {patientData.appointments?.length ? patientData.appointments.map((item) => (
                  <div className="dd-row" key={item.id}>
                    <strong>{formatDate(item.appDate)}</strong>
                    <span>{item.status}</span>
                    <small>{item.doctorName}</small>
                  </div>
                )) : <EmptyRows text={t.noData} />}
              </div>
            </Section>

            <Section title={t.medications}>
              <div className="dd-list">
                {patientData.medications?.length ? patientData.medications.map((item) => (
                  <div className="dd-row" key={item.id}>
                    <strong>{item.drugName}</strong>
                    <span>{item.dosage || "-"} · {item.frequency || "-"}</span>
                    <small>{item.isActive ? "Active" : "Inactive"}</small>
                  </div>
                )) : <EmptyRows text={t.noData} />}
              </div>
            </Section>

            <Section title={t.vitals}>
              <div className="dd-list">
                {patientData.vitals?.length ? patientData.vitals.map((item) => (
                  <div className="dd-row" key={item.id}>
                    <strong>{formatDate(item.createdAt)}</strong>
                    <span>HR {item.heartRate || "-"} · BP {item.bloodPressure || "-"} · W {item.weight || "-"}</span>
                    <small>{item.riskLevel}</small>
                  </div>
                )) : <EmptyRows text={t.noData} />}
              </div>
            </Section>

            <Section title={t.tests}>
              <div className="dd-list">
                {patientData.medicalTests?.length ? patientData.medicalTests.map((item) => (
                  <div className="dd-row" key={item.id}>
                    <strong>{item.testType}</strong>
                    <span>{item.doctorNotes || "-"}</span>
                    <small>{formatDate(item.createdAt)}</small>
                  </div>
                )) : <EmptyRows text={t.noData} />}
              </div>
            </Section>

            <Section title={t.plans}>
              <div className="dd-list">
                {patientData.healthPlans?.length ? patientData.healthPlans.map((item) => (
                  <div className="dd-row" key={item.id}>
                    <strong>{formatDate(item.createdAt)}</strong>
                    <span>{item.dietPlan || "-"}</span>
                    <small>{item.exercisePlan || "-"}</small>
                  </div>
                )) : <EmptyRows text={t.noData} />}
              </div>
            </Section>

            <Section title={t.patientBlood}>
              <div className="dd-list">
                {patientData.bloodRequests?.length ? patientData.bloodRequests.map((item) => (
                  <div className="dd-row dd-row-action" key={item.id}>
                    <strong>{item.type === "Donate" ? "Donor" : "Need"} · {item.bloodGroup}</strong>
                    <span>{item.name} · {item.location}</span>
                    <small>{item.phone} · {formatDate(item.createdAt)}</small>
                    <button className="dd-delete-btn" onClick={() => deleteBloodRequest(item.id)}>{t.deleteBlood}</button>
                  </div>
                )) : <EmptyRows text={t.noData} />}
              </div>
            </Section>
          </>
        )}
      </main>
    </div>
  );
}

const CSS = `
*,*::before,*::after{box-sizing:border-box}
body{margin:0}
.dd-app{min-height:100vh;background:#f4f8fc;color:#172033;font-family:'Segoe UI',Arial,sans-serif}
.dd-app.dark{background:#07111f;color:#e7eefc}
.dd-header{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.25rem 2rem;background:rgba(255,255,255,.92);border-bottom:1px solid #dbeafe;position:sticky;top:0;z-index:5;backdrop-filter:blur(16px);box-shadow:0 10px 30px rgba(14,165,233,.08)}
.dd-app.dark .dd-header{background:rgba(7,17,31,.92);border-color:#1e3a5f;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.dd-header p{margin:0 0 .25rem;color:#0ea5e9;font-weight:800;letter-spacing:.02em}
.dd-header h1{margin:0;font-size:1.7rem}
.dd-header span{color:#64748b}
.dd-app.dark .dd-header span{color:#9eb2d4}
.dd-actions,.dd-toolbar{display:flex;gap:.6rem;flex-wrap:wrap}
button{border:0;border-radius:8px;padding:.7rem 1rem;font-weight:700;cursor:pointer;background:#0ea5e9;color:white}
button:disabled{opacity:.65;cursor:not-allowed}
.dd-actions button{background:#edf3f8;color:#172033}
.dd-app.dark .dd-actions button{background:#1c2a44;color:#e7eefc}
.dd-main{max-width:1160px;margin:0 auto;padding:1.5rem}
.dd-toolbar{background:#fff;border:1px solid #dbeafe;padding:1rem;border-radius:12px;margin-bottom:1rem;box-shadow:0 12px 28px rgba(15,23,42,.05)}
.dd-app.dark .dd-toolbar,.dd-app.dark .dd-section{background:#111b2e;border-color:#25344f}
.dd-toolbar input{flex:1;min-width:240px;border:1px solid #d8deea;border-radius:8px;padding:.75rem 1rem;font-size:1rem;background:#fff;color:#172033}
.dd-app.dark .dd-toolbar input{background:#0b1220;color:#e7eefc;border-color:#314261}
.dd-error{background:#fee2e2;color:#991b1b;padding:.85rem 1rem;border-radius:8px;margin-bottom:1rem}
.dd-empty,.dd-guard{padding:2rem;text-align:center;color:#64748b}
.dd-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.8rem;margin-bottom:1rem}
.dd-stat{background:linear-gradient(135deg,#0ea5e9,#14b8a6);color:white;border-radius:12px;padding:1rem;min-height:94px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 12px 28px rgba(14,165,233,.18)}
.dd-stat span{font-size:.85rem;opacity:.9}
.dd-stat strong{font-size:1.55rem}
.dd-stats.patient .dd-stat{background:linear-gradient(135deg,#0284c7,#0f766e)}
.dd-section{background:#fff;border:1px solid #dbeafe;border-radius:12px;padding:1.1rem;margin-bottom:1rem;box-shadow:0 12px 28px rgba(15,23,42,.05)}
.dd-section h2{font-size:1.08rem;margin:.1rem 0 1rem;color:#0284c7}
.dd-app.dark .dd-section h2{color:#38bdf8}
.dd-profile{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.7rem}
.dd-profile div,.dd-row,.dd-empty-row{border:1px solid #dbeafe;border-radius:10px;padding:.85rem;background:#f8fbff}
.dd-app.dark .dd-profile div,.dd-app.dark .dd-row,.dd-app.dark .dd-empty-row{background:#0b1220;border-color:#25344f}
.dd-profile span,.dd-row small{display:block;color:#64748b;font-size:.82rem}
.dd-app.dark .dd-profile span,.dd-app.dark .dd-row small{color:#9eb2d4}
.dd-list{display:grid;gap:.55rem}
.dd-row{display:grid;grid-template-columns:minmax(140px,1fr) minmax(180px,2fr) minmax(100px,1fr);gap:.7rem;align-items:center}
.dd-row-action{grid-template-columns:minmax(130px,1fr) minmax(170px,2fr) minmax(90px,1fr) auto}
.dd-delete-btn{background:#dc2626;padding:.55rem .75rem;font-size:.78rem;white-space:nowrap}
.dd-delete-btn:hover{filter:brightness(1.05)}
@media(max-width:720px){.dd-header{align-items:flex-start;flex-direction:column;padding:1rem}.dd-main{padding:1rem}.dd-row{grid-template-columns:1fr}}
`;

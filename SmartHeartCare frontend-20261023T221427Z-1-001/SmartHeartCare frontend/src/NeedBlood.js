import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "./api";

const T = {
  en: {
    title: "Need Blood",
    subtitle: "All blood requests and donor offers submitted by registered users.",
    loading: "Loading blood requests...",
    empty: "No blood requests have been published yet.",
    error: "Unable to load blood requests.",
    back: "Back home",
    donate: "Donor offer",
    need: "Blood needed",
    units: "units",
    lang: "العربية",
    day: "Day",
    night: "Night",
  },
  ar: {
    title: "احتياج الدم",
    subtitle: "كل طلبات الدم وعروض التبرع المنشورة من المستخدمين المسجلين.",
    loading: "جار تحميل طلبات الدم...",
    empty: "لا توجد طلبات دم منشورة بعد.",
    error: "تعذر تحميل طلبات الدم.",
    back: "العودة للرئيسية",
    donate: "عرض تبرع",
    need: "مطلوب دم",
    units: "وحدات",
    lang: "English",
    day: "نهاري",
    night: "ليلي",
  },
};

const formatDate = (value) => value ? new Date(value).toLocaleString() : "";

export default function NeedBlood() {
  const [lang, setLang] = useState("en");
  const [dark, setDark] = useState(false);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const t = T[lang];

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    apiFetch("/api/BloodRequests")
      .then((data) => {
        if (mounted) {
          setRequests(data || []);
          setError("");
        }
      })
      .catch((err) => {
        if (mounted) setError(err.message || t.error);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => { mounted = false; };
  }, [t.error]);

  return (
    <div className={`nb-app${dark ? " dark" : ""}`} dir={lang === "ar" ? "rtl" : "ltr"}>
      <style>{CSS}</style>
      <header className="nb-header">
        <div>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
        <div className="nb-actions">
          <button onClick={() => setLang(lang === "en" ? "ar" : "en")}>{t.lang}</button>
          <button onClick={() => setDark(!dark)}>{dark ? t.day : t.night}</button>
          <Link to="/SmartHeartCare">{t.back}</Link>
        </div>
      </header>

      <main className="nb-main">
        {isLoading && <div className="nb-empty">{t.loading}</div>}
        {error && <div className="nb-error">{error}</div>}
        {!isLoading && !error && requests.length === 0 && <div className="nb-empty">{t.empty}</div>}

        <div className="nb-grid">
          {requests.map((request) => {
            const isDonate = request.type === "Donate";
            return (
              <article className={`nb-card${isDonate ? " donate" : ""}`} key={request.id}>
                <div className="nb-card-top">
                  <span>{isDonate ? t.donate : t.need}</span>
                  <strong>{request.bloodGroup}</strong>
                </div>
                <h2>{request.name}</h2>
                <p>{request.location}</p>
                <div className="nb-meta">
                  <span>{request.phone}</span>
                  <span>{request.email}</span>
                  {request.units && <span>{request.units} {t.units}</span>}
                  {request.urgency && <span>{request.urgency}</span>}
                </div>
                {request.message && <p className="nb-message">{request.message}</p>}
                <footer>
                  <span>{request.createdByName}</span>
                  <time>{formatDate(request.createdAt)}</time>
                </footer>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}

const CSS = `
*,*::before,*::after{box-sizing:border-box}
body{margin:0}
.nb-app{min-height:100vh;background:#f5f8fc;color:#172033;font-family:'Segoe UI',Arial,sans-serif}
.nb-app.dark{background:#0b1220;color:#e7eefc}
.nb-header{display:flex;justify-content:space-between;gap:1rem;align-items:center;padding:1.25rem 2rem;background:#fff;border-bottom:1px solid #e5e9f2;position:sticky;top:0;z-index:5}
.nb-app.dark .nb-header{background:#111b2e;border-color:#263552}
.nb-header h1{margin:0;font-size:1.7rem;color:#d62646}
.nb-header p{margin:.3rem 0 0;color:#64748b}
.nb-app.dark .nb-header p{color:#9eb2d4}
.nb-actions{display:flex;gap:.55rem;align-items:center;flex-wrap:wrap}
.nb-actions button,.nb-actions a{border:0;border-radius:8px;padding:.68rem .9rem;background:#edf3f8;color:#172033;text-decoration:none;font-weight:700;cursor:pointer}
.nb-app.dark .nb-actions button,.nb-app.dark .nb-actions a{background:#1c2a44;color:#e7eefc}
.nb-main{max-width:1160px;margin:0 auto;padding:1.5rem}
.nb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem}
.nb-card{background:#fff;border:1px solid #e5e9f2;border-radius:8px;padding:1rem;box-shadow:0 8px 24px rgba(20,30,50,.06)}
.nb-app.dark .nb-card{background:#111b2e;border-color:#263552}
.nb-card-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem}
.nb-card-top span{background:#fee2e2;color:#991b1b;border-radius:999px;padding:.3rem .65rem;font-weight:800;font-size:.78rem}
.nb-card.donate .nb-card-top span{background:#dcfce7;color:#166534}
.nb-card-top strong{font-size:2rem;color:#d62646}
.nb-card h2{margin:.1rem 0;font-size:1.1rem}
.nb-card p{color:#64748b;margin:.35rem 0}
.nb-app.dark .nb-card p{color:#9eb2d4}
.nb-meta{display:flex;flex-wrap:wrap;gap:.4rem;margin:.7rem 0}
.nb-meta span{background:#f1f5f9;border-radius:999px;padding:.3rem .55rem;font-size:.82rem}
.nb-app.dark .nb-meta span{background:#0b1220}
.nb-message{padding:.7rem;border-radius:8px;background:#f8fafc}
.nb-app.dark .nb-message{background:#0b1220}
.nb-card footer{display:flex;justify-content:space-between;gap:.8rem;color:#94a3b8;font-size:.8rem;margin-top:.8rem;border-top:1px solid #edf2f7;padding-top:.75rem}
.nb-app.dark .nb-card footer{border-color:#263552}
.nb-empty,.nb-error{padding:1.2rem;border-radius:8px;background:#fff;border:1px solid #e5e9f2;margin-bottom:1rem;text-align:center}
.nb-error{background:#fee2e2;color:#991b1b}
.nb-app.dark .nb-empty{background:#111b2e;border-color:#263552}
@media(max-width:720px){.nb-header{align-items:flex-start;flex-direction:column;padding:1rem}.nb-main{padding:1rem}}
`;

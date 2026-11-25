import { useCallback, useState, useEffect, useRef } from "react";
import { apiFetch, getStoredAuth } from "./api";

const T = {
  en: {
    dir: "ltr",
    langBtn: "العربية",
    darkBtn: "🌙 Night Mode",
    lightBtn: "☀️ Light Mode",
    cardiacCenter: "Heart Smart Care · Cardiac Center",
    saveProfile: "Save Profile",
    personalInfo: "Personal Information",
    medicalInfo: "Medical Information",
    medications: "Medications",
    uploads: "Medical Records",
    name: "Full Name",
    dob: "Date of Birth",
    age: "Age",
    gender: "Gender",
    phone: "Mobile Number",
    address: "Address",
    emergencyContact: "Emergency Contact",
    bloodType: "Blood Type",
    diagnosis: "Primary Diagnosis",
    bp: "Blood Pressure",
    cholesterol: "Cholesterol (mg/dL)",
    ejectionFraction: "Ejection Fraction (%)",
    lastECG: "Last ECG Date",
    nextAppt: "Next Appointment",
    doctor: "Attending Physician",
    uploadECG: "Upload ECG",
    uploadScans: "Upload Scans & Labs",
    addMed: "+ Add Medication",
    medName: "Medication Name",
    dose: "Dose",
    freq: "Frequency",
    since: "Since (Year)",
    status: "Status",
    active: "Active",
    bpm: "BPM",
    noFiles: "No files uploaded yet",
    clickUpload: "Click to upload or drag & drop",
    profileSaved: "Profile saved successfully!",
    fileSaved: "File uploaded successfully!",
    medAdded: "Medication added!",
    medDeleted: "Medication removed.",
    cancel: "Cancel",
    add: "Add",
    deleteMed: "Remove",
    namePh: "Enter your full name",
    dobPh: "YYYY-MM-DD",
    agePh: "e.g. 45",
    genderPh: "Male / Female",
    phonePh: "+20 100 000 0000",
    addressPh: "Street, City, Country",
    emergencyPh: "Name · Phone number",
    bloodPh: "A+ / B- / O+ ...",
    diagnosisPh: "e.g. Ischemic Heart Disease",
    bpPh: "e.g. 120/80",
    cholPh: "e.g. 190",
    efPh: "e.g. 55",
    lastECGPh: "e.g. 2026-01-15",
    nextApptPh: "e.g. 2026-03-05",
    doctorPh: "Dr. Name",
    medNamePh: "e.g. Aspirin",
    dosePh: "e.g. 100mg",
    freqPh: "e.g. Once daily",
    sincePh: "e.g. 2022",
    noMeds: "No medications added yet.",
    ecgLive: "ECG Monitor",
    normalRhythm: "Normal Sinus Rhythm",
    completeProfile: "Complete your profile",
    completeProfileSub: "Fill in your information below",
    yrs: "yrs",
  },
  ar: {
    dir: "rtl",
    langBtn: "English",
    darkBtn: "🌙 الوضع الليلي",
    lightBtn: "☀️ الوضع النهاري",
    cardiacCenter: "هارت سمارت كير · مركز القلب",
    saveProfile: "حفظ الملف",
    personalInfo: "المعلومات الشخصية",
    medicalInfo: "المعلومات الطبية",
    medications: "الأدوية",
    uploads: "السجلات الطبية",
    name: "الاسم الكامل",
    dob: "تاريخ الميلاد",
    age: "العمر",
    gender: "الجنس",
    phone: "رقم الجوال",
    address: "العنوان",
    emergencyContact: "جهة الطوارئ",
    bloodType: "فصيلة الدم",
    diagnosis: "التشخيص الرئيسي",
    bp: "ضغط الدم",
    cholesterol: "الكوليسترول (ملغ/ديسيلتر)",
    ejectionFraction: "كسر القذف (%)",
    lastECG: "تاريخ آخر رسم قلب",
    nextAppt: "الموعد القادم",
    doctor: "الطبيب المعالج",
    uploadECG: "رفع رسم القلب (ECG)",
    uploadScans: "رفع الأشعة والمختبر",
    addMed: "+ إضافة دواء",
    medName: "اسم الدواء",
    dose: "الجرعة",
    freq: "التكرار",
    since: "منذ (السنة)",
    status: "الحالة",
    active: "نشط",
    bpm: "ن/د",
    noFiles: "لم يتم رفع ملفات بعد",
    clickUpload: "اضغط للرفع أو اسحب وأفلت",
    profileSaved: "تم حفظ الملف بنجاح!",
    fileSaved: "تم رفع الملف بنجاح!",
    medAdded: "تمت إضافة الدواء!",
    medDeleted: "تم حذف الدواء.",
    cancel: "إلغاء",
    add: "إضافة",
    deleteMed: "حذف",
    namePh: "أدخل اسمك الكامل",
    dobPh: "YYYY-MM-DD",
    agePh: "مثال: 45",
    genderPh: "ذكر / أنثى",
    phonePh: "+20 100 000 0000",
    addressPh: "الشارع، المدينة، الدولة",
    emergencyPh: "الاسم · رقم الهاتف",
    bloodPh: "A+ / B- / O+ ...",
    diagnosisPh: "مثال: مرض القلب الإقفاري",
    bpPh: "مثال: 120/80",
    cholPh: "مثال: 190",
    efPh: "مثال: 55",
    lastECGPh: "مثال: 2026-01-15",
    nextApptPh: "مثال: 2026-03-05",
    doctorPh: "د. الاسم",
    medNamePh: "مثال: أسبرين",
    dosePh: "مثال: 100mg",
    freqPh: "مثال: مرة يومياً",
    sincePh: "مثال: 2022",
    noMeds: "لم يتم إضافة أدوية بعد.",
    ecgLive: "مراقب القلب",
    normalRhythm: "إيقاع جيبي طبيعي",
    completeProfile: "أكمل ملفك الشخصي",
    completeProfileSub: "أدخل بياناتك أدناه",
    yrs: "سنة",
  },
};

function toDateInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function calculateAge(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  let age = now.getFullYear() - date.getFullYear();
  const monthDelta = now.getMonth() - date.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < date.getDate())) age -= 1;
  return age > 0 ? String(age) : "";
}

function mapMedicationFromApi(medication) {
  return {
    id: medication.id,
    name: medication.drugName || "",
    dose: medication.dosage || "",
    freq: medication.frequency || "",
    since: medication.startDate ? new Date(medication.startDate).getFullYear().toString() : "",
    status: medication.isActive === false ? "Inactive" : "Active",
  };
}

function mapMedicationToApi(medication) {
  return {
    drugName: medication.name,
    dosage: medication.dose || null,
    frequency: medication.freq || null,
    startDate: medication.since ? `${medication.since}-01-01T00:00:00.000Z` : new Date().toISOString(),
  };
}

/* ── Live ECG Canvas ── */
function ECGLine({ dark }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    const W = c.width, H = c.height;
    const color = dark ? "#3b82f6" : "#ef4444";
    const glow = dark ? "rgba(59,130,246,0.7)" : "rgba(239,68,68,0.6)";
    let f = 0, id;
    const ecgY = x => {
      const cyc = (x % 120) / 120;
      if (cyc < 0.10) return H/2 + Math.sin(cyc/0.10*Math.PI)*4;
      if (cyc < 0.15) return H/2 - Math.sin((cyc-0.10)/0.05*Math.PI)*42;
      if (cyc < 0.20) return H/2 + Math.sin((cyc-0.15)/0.05*Math.PI)*18;
      if (cyc < 0.35) return H/2 + Math.sin((cyc-0.20)/0.15*Math.PI)*7;
      return H/2;
    };
    const draw = () => {
      ctx.clearRect(0,0,W,H);
      ctx.shadowBlur = 10; ctx.shadowColor = glow;
      ctx.strokeStyle = color; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x=0;x<W;x++) { const y=ecgY(x+f); x===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }
      ctx.stroke();
      const dx=(f*2)%W, dy=ecgY(dx+f);
      ctx.shadowBlur=18; ctx.fillStyle=color;
      ctx.beginPath(); ctx.arc(dx,dy,4.5,0,Math.PI*2); ctx.fill();
      f+=1.8; id=requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, [dark]);
  return <canvas ref={ref} width={320} height={65} style={{width:"100%",height:65}} />;
}

/* ── Upload Zone ── */
function UploadZone({ label, files, onUpload, dark, t }) {
  const inp = useRef(null);
  const [drag, setDrag] = useState(false);
  const ac = dark ? "#3b82f6" : "#ef4444";
  const handle = fs => {
    const arr = Array.from(fs).map(f=>({name:f.name,size:(f.size/1024).toFixed(1)+" KB",date:new Date().toLocaleDateString()}));
    onUpload(arr);
  };
  return (
    <div>
      <div
        onClick={()=>inp.current.click()}
        onDragOver={e=>{e.preventDefault();setDrag(true);}}
        onDragLeave={()=>setDrag(false)}
        onDrop={e=>{e.preventDefault();setDrag(false);handle(e.dataTransfer.files);}}
        style={{
          border:`2px dashed ${drag?ac:(dark?"#1e3a6e":"#fecaca")}`,
          borderRadius:14,padding:"24px 16px",textAlign:"center",cursor:"pointer",
          transition:"all 0.3s",
          background:drag?(dark?"rgba(59,130,246,0.1)":"rgba(239,68,68,0.05)"):(dark?"rgba(255,255,255,0.02)":"rgba(239,68,68,0.02)"),
          transform:drag?"scale(1.015)":"scale(1)",
        }}>
        <div style={{fontSize:32,marginBottom:7}}>📁</div>
        <div style={{fontWeight:700,fontSize:13,color:ac,marginBottom:3}}>{label}</div>
        <div style={{fontSize:11,color:dark?"#475569":"#9ca3af"}}>{t.clickUpload}</div>
        <input ref={inp} type="file" multiple style={{display:"none"}} onChange={e=>handle(e.target.files)}/>
      </div>
      {files.map((f,i)=>(
        <div key={i} style={{
          display:"flex",alignItems:"center",justifyContent:"space-between",
          padding:"7px 12px",borderRadius:8,marginTop:6,
          background:dark?"rgba(59,130,246,0.07)":"rgba(239,68,68,0.04)",
          border:`1px solid ${dark?"rgba(59,130,246,0.18)":"rgba(239,68,68,0.12)"}`,
          animation:"fadeIn 0.3s ease",
        }}>
          <span style={{fontSize:13,color:ac,fontWeight:600}}>📄 {f.name}</span>
          <span style={{fontSize:11,color:dark?"#475569":"#9ca3af"}}>{f.size} · {f.date}</span>
        </div>
      ))}
      {files.length===0 && <div style={{fontSize:12,color:dark?"#334155":"#9ca3af",textAlign:"center",marginTop:8}}>{t.noFiles}</div>}
    </div>
  );
}

/* ── Add Medication Modal ── */
function MedModal({ dark, t, onAdd, onClose }) {
  const [form, setForm] = useState({name:"",dose:"",freq:"",since:""});
  const ac = dark ? "#3b82f6" : "#ef4444";
  const inputStyle = {
    width:"100%",padding:"10px 13px",
    background:dark?"#0f2040":"#f8faff",
    border:`1.5px solid ${dark?"#1e3a6e":"#fecaca"}`,
    borderRadius:10,color:dark?"#e2e8f0":"#1e293b",
    fontSize:14,fontWeight:600,outline:"none",boxSizing:"border-box",
    fontFamily:"inherit",textAlign:t.dir==="rtl"?"right":"left",transition:"border 0.2s",
  };
  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));
  return (
    <div style={{
      position:"fixed",inset:0,zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",
      background:"rgba(0,0,0,0.6)",backdropFilter:"blur(6px)",
    }} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:dark?"#0c1a35":"#fff",
        border:`1px solid ${dark?"rgba(59,130,246,0.25)":"rgba(239,68,68,0.15)"}`,
        borderRadius:20,padding:"32px 28px",width:"min(460px,95vw)",
        boxShadow:dark?"0 30px 80px rgba(0,0,0,0.7)":"0 30px 80px rgba(239,68,68,0.15)",
        animation:"fadeIn 0.3s ease",direction:t.dir,
      }}>
        <div style={{fontWeight:800,fontSize:18,color:dark?"#e2e8f0":"#1e293b",marginBottom:20,display:"flex",alignItems:"center",gap:8}}>
          <span>💊</span>{t.addMed}
        </div>
        {[
          [t.medName,"name",t.medNamePh],
          [t.dose,   "dose",t.dosePh],
          [t.freq,   "freq",t.freqPh],
          [t.since,  "since",t.sincePh],
        ].map(([label,key,ph])=>(
          <div key={key} style={{marginBottom:14}}>
            <div style={{fontSize:11,fontWeight:700,color:dark?"#64748b":"#94a3b8",textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:5}}>{label}</div>
            <input style={inputStyle} placeholder={ph} value={form[key]} onChange={set(key)}
              onFocus={e=>e.target.style.borderColor=ac}
              onBlur={e=>e.target.style.borderColor=dark?"#1e3a6e":"#fecaca"}/>
          </div>
        ))}
        <div style={{display:"flex",gap:10,marginTop:6}}>
          <button onClick={()=>{ if(!form.name) return; onAdd({...form,status:t.active}); }} style={{
            flex:1,padding:"11px",
            background:dark?"linear-gradient(135deg,#1e3a8a,#3b82f6)":"linear-gradient(135deg,#ef4444,#dc2626)",
            color:"white",border:"none",borderRadius:11,fontWeight:800,fontSize:14,cursor:"pointer",
            boxShadow:`0 6px 20px ${dark?"rgba(59,130,246,0.35)":"rgba(239,68,68,0.3)"}`,
          }}>{t.add}</button>
          <button onClick={onClose} style={{
            flex:1,padding:"11px",
            background:dark?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.04)",
            color:dark?"#94a3b8":"#64748b",border:`1px solid ${dark?"#1e3a6e":"#e2e8f0"}`,
            borderRadius:11,fontWeight:700,fontSize:14,cursor:"pointer",
          }}>{t.cancel}</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════ */
export default function HeartPatientProfile() {
  const [lang, setLang]         = useState("en");
  const [dark, setDark]         = useState(false);
  const [mounted, setMounted]   = useState(false);
  const [activeTab, setActiveTab] = useState("personal");
  const [ecgFiles, setEcgFiles]   = useState([]);
  const [scanFiles, setScanFiles] = useState([]);
  const [beat, setBeat]         = useState(true);
  const [toast, setToast]       = useState(null);
  const [meds, setMeds]         = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // All fields start completely empty
  const [personal, setPersonal] = useState({
    name:"", dob:"", age:"", gender:"", phone:"", address:"", emergency:"", bloodType:""
  });
  const [medical, setMedical] = useState({
    diagnosis:"", bp:"", cholesterol:"", ef:"", lastECG:"", nextAppt:"", doctor:""
  });

  const t = T[lang];

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    const iv = setInterval(() => setBeat(b=>!b), 1800);
    return () => clearInterval(iv);
  }, []);

  const showToast = useCallback((msg) => { setToast(msg); setTimeout(()=>setToast(null), 2800); }, []);

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      if (!getStoredAuth()?.token) return;

      setIsSyncing(true);
      try {
        const [patient, medications] = await Promise.all([
          apiFetch("/api/Patients/me"),
          apiFetch("/api/Medications/me"),
        ]);

        if (!mounted) return;

        const dob = toDateInputValue(patient?.birthDate);
        setPersonal(p => ({
          ...p,
          name: patient?.name || "",
          dob,
          age: calculateAge(dob),
          phone: patient?.phone || "",
          bloodType: patient?.bloodType || "",
        }));
        setMeds((medications || []).map(mapMedicationFromApi));
      } catch (error) {
        if (mounted) showToast(error.message || (lang === "ar" ? "تعذر تحميل الملف من الخادم." : "Unable to load your profile from the backend."));
      } finally {
        if (mounted) setIsSyncing(false);
      }
    };

    loadProfile();
    return () => {
      mounted = false;
    };
  }, [lang, showToast]);

  const saveProfile = async () => {
    if (!getStoredAuth()?.token) {
      showToast(lang === "ar" ? "يرجى تسجيل الدخول لحفظ الملف." : "Please sign in to save your profile.");
      return;
    }

    setIsSyncing(true);
    try {
      await apiFetch("/api/Patients/me", {
        method: "PUT",
        body: {
          fullName: personal.name || null,
          phone: personal.phone || null,
          birthDate: personal.dob ? `${personal.dob}T00:00:00.000Z` : null,
          bloodType: personal.bloodType || null,
        },
      });
      showToast(t.profileSaved);
    } catch (error) {
      showToast(error.message || (lang === "ar" ? "تعذر حفظ الملف." : "Unable to save profile."));
    } finally {
      setIsSyncing(false);
    }
  };

  const addMed = async (med) => {
    if (!getStoredAuth()?.token) {
      showToast(lang === "ar" ? "يرجى تسجيل الدخول لحفظ الدواء." : "Please sign in to save medication.");
      return;
    }

    setIsSyncing(true);
    try {
      const saved = await apiFetch("/api/Medications", {
        method: "POST",
        body: mapMedicationToApi(med),
      });
      setMeds(m=>[...m,mapMedicationFromApi(saved)]);
      setShowModal(false);
      showToast(t.medAdded);
    } catch (error) {
      showToast(error.message || (lang === "ar" ? "تعذر إضافة الدواء." : "Unable to add medication."));
    } finally {
      setIsSyncing(false);
    }
  };

  const delMed = async (i) => {
    const med = meds[i];
    if (!med) return;

    setIsSyncing(true);
    try {
      if (med.id) await apiFetch(`/api/Medications/${med.id}`, { method: "DELETE" });
      setMeds(m=>m.filter((_,idx)=>idx!==i));
      showToast(t.medDeleted);
    } catch (error) {
      showToast(error.message || (lang === "ar" ? "تعذر حذف الدواء." : "Unable to remove medication."));
    } finally {
      setIsSyncing(false);
    }
  };

  // Theme tokens
  const bg          = dark ? "#060d1f" : "#f8faff";
  const cardBg      = dark ? "#0c1a35" : "#ffffff";
  const border      = dark ? "rgba(59,130,246,0.15)" : "rgba(239,68,68,0.1)";
  const textPrimary = dark ? "#e2e8f0" : "#1e293b";
  const textSec     = dark ? "#64748b" : "#94a3b8";
  const accent      = dark ? "#3b82f6" : "#ef4444";
  const inputBg     = dark ? "#0f2040" : "#f8faff";
  const inputBorder = dark ? "#1e3a6e" : "#fecaca";

  const inputStyle = {
    width:"100%",padding:"10px 14px",
    background:inputBg,border:`1.5px solid ${inputBorder}`,
    borderRadius:10,color:textPrimary,fontSize:14,fontWeight:600,
    outline:"none",transition:"border 0.3s",fontFamily:"inherit",
    boxSizing:"border-box",textAlign:t.dir==="rtl"?"right":"left",
  };
  const focusIn  = e => e.target.style.borderColor = accent;
  const focusOut = e => e.target.style.borderColor = inputBorder;

  const tabs = [
    { id:"personal", label:t.personalInfo, icon:"👤" },
    { id:"medical",  label:t.medicalInfo,  icon:"🩺" },
    { id:"meds",     label:t.medications,  icon:"💊" },
    { id:"uploads",  label:t.uploads,      icon:"📋" },
  ];

  const setP = k => e => setPersonal(p=>({...p,[k]:e.target.value}));
  const setM = k => e => setMedical(m=>({...m,[k]:e.target.value}));

  return (
    <div style={{
      minHeight:"100vh",background:bg,direction:t.dir,transition:"background 0.4s",
      fontFamily:lang==="ar"?"'Tajawal','Nunito',sans-serif":"'Nunito','Tajawal',sans-serif",
      position:"relative",overflow:"hidden",paddingBottom:40,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Tajawal:wght@400;500;700;800&display=swap');
        @keyframes heartbeat{0%,100%{transform:scale(1);}14%{transform:scale(1.32);}28%{transform:scale(1);}42%{transform:scale(1.2);}70%{transform:scale(1);}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes float{0%,100%{transform:translateY(0);}50%{transform:translateY(-7px);}}
        @keyframes orb{0%,100%{opacity:0.3;}50%{opacity:0.55;}}
        @keyframes glow{0%,100%{box-shadow:0 0 18px ${dark?"rgba(59,130,246,0.3)":"rgba(239,68,68,0.2)"};}50%{box-shadow:0 0 36px ${dark?"rgba(59,130,246,0.6)":"rgba(239,68,68,0.4)"};}}
        @keyframes blink{0%,100%{opacity:1;}50%{opacity:0.35;}}
        .tab-btn:hover{transform:translateY(-2px);}
        .del-btn:hover{background:rgba(239,68,68,0.18)!important;color:#ef4444!important;}
        .save-btn:hover{transform:translateY(-2px);filter:brightness(1.08);}
        ::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:${dark?"#1e3a6e":"#fecaca"};border-radius:3px;}
      `}</style>

      {/* Ambient background orbs */}
      {[[380,"8%","4%",6],[260,"65%","72%",8],[460,"28%","55%",7],[220,"78%","12%",9],[300,"5%","78%",5]].map(([s,top,left,dur],i)=>(
        <div key={i} style={{
          position:"fixed",borderRadius:"50%",pointerEvents:"none",
          width:s,height:s,top,left,
          background:dark
            ?`radial-gradient(circle,rgba(59,130,246,${[0.06,0.04,0.05,0.03,0.04][i]}) 0%,transparent 70%)`
            :`radial-gradient(circle,rgba(239,68,68,${[0.04,0.03,0.025,0.03,0.02][i]}) 0%,transparent 70%)`,
          animation:`orb ${dur}s ease-in-out infinite`,animationDelay:`${i*1.3}s`,
        }}/>
      ))}

      {/* ── Top Bar ── */}
      <div style={{
        position:"sticky",top:0,zIndex:100,
        background:dark?"rgba(6,13,31,0.93)":"rgba(248,250,255,0.93)",
        backdropFilter:"blur(20px)",borderBottom:`1px solid ${border}`,
        padding:"12px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",
      }}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{
            fontSize:34,
            animation:beat?"heartbeat 0.8s ease-in-out infinite":"none",
            filter:dark?"drop-shadow(0 0 12px rgba(59,130,246,0.9))":"drop-shadow(0 0 8px rgba(239,68,68,0.7))",
          }}>❤️</div>
          <div>
            <div style={{fontWeight:900,fontSize:16,color:accent,letterSpacing:"-0.5px"}}>Heart Smart Care</div>
            <div style={{fontSize:11,color:textSec,fontWeight:600}}>{t.cardiacCenter}</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>setLang(l=>l==="en"?"ar":"en")} style={{
            padding:"8px 16px",borderRadius:20,border:`1.5px solid ${border}`,
            background:dark?"rgba(59,130,246,0.1)":"rgba(239,68,68,0.06)",
            color:accent,fontWeight:700,fontSize:13,cursor:"pointer",transition:"all 0.3s",
          }}>🌐 {t.langBtn}</button>
          <button onClick={()=>setDark(d=>!d)} style={{
            padding:"8px 16px",borderRadius:20,
            border:`1.5px solid ${dark?"rgba(59,130,246,0.4)":"rgba(239,68,68,0.2)"}`,
            background:dark?"rgba(59,130,246,0.15)":"rgba(239,68,68,0.06)",
            color:dark?"#3b82f6":"#ef4444",fontWeight:700,fontSize:13,cursor:"pointer",
            transition:"all 0.3s",animation:dark?"glow 2s ease-in-out infinite":"none",
          }}>{dark?t.lightBtn:t.darkBtn}</button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position:"fixed",top:68,left:"50%",transform:"translateX(-50%)",
          background:dark?"#0c2a4a":"#fff",border:`1px solid ${accent}`,
          color:accent,padding:"10px 24px",borderRadius:12,fontWeight:700,fontSize:14,
          zIndex:999,boxShadow:`0 10px 30px ${dark?"rgba(0,0,0,0.5)":"rgba(239,68,68,0.2)"}`,
          animation:"fadeIn 0.3s ease",whiteSpace:"nowrap",
        }}>✅ {toast}</div>
      )}

      {showModal && <MedModal dark={dark} t={t} onAdd={addMed} onClose={()=>setShowModal(false)}/>}

      <div style={{maxWidth:1060,margin:"0 auto",padding:"0 20px"}}>

        {/* ── Hero Banner ── */}
        <div style={{
          marginTop:26,background:cardBg,borderRadius:22,border:`1px solid ${border}`,
          padding:"26px 28px",display:"flex",alignItems:"center",gap:22,flexWrap:"wrap",
          boxShadow:dark?"0 20px 60px rgba(0,0,0,0.4)":"0 20px 60px rgba(239,68,68,0.07)",
          opacity:mounted?1:0,transform:mounted?"translateY(0)":"translateY(40px)",
          transition:"opacity 0.7s cubic-bezier(.22,1,.36,1),transform 0.7s cubic-bezier(.22,1,.36,1)",
        }}>
          {/* Avatar — shows initial letter once name is typed */}
          <div style={{
            width:82,height:82,borderRadius:"50%",flexShrink:0,
            background:dark?"linear-gradient(135deg,#1e3a8a,#3b82f6)":"linear-gradient(135deg,#fca5a5,#ef4444)",
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:personal.name?36:30,
            color:"white",fontWeight:900,
            boxShadow:`0 0 28px ${dark?"rgba(59,130,246,0.5)":"rgba(239,68,68,0.4)"}`,
            border:`3px solid ${accent}`,animation:"float 3.5s ease-in-out infinite",
          }}>
            {personal.name ? personal.name.charAt(0).toUpperCase() : "👤"}
          </div>

          <div style={{flex:1,minWidth:180}}>
            <div style={{fontWeight:900,fontSize:22,color:personal.name?textPrimary:textSec,letterSpacing:"-0.5px",marginBottom:5}}>
              {personal.name || t.completeProfile}
            </div>
            {!personal.name && (
              <div style={{fontSize:13,color:textSec,fontWeight:600,marginBottom:8}}>{t.completeProfileSub}</div>
            )}
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {personal.bloodType && (
                <span style={{padding:"3px 12px",borderRadius:20,background:"rgba(239,68,68,0.1)",color:"#ef4444",fontWeight:700,fontSize:12}}>
                  🩸 {personal.bloodType}
                </span>
              )}
              {medical.diagnosis && (
                <span style={{padding:"3px 12px",borderRadius:20,background:dark?"rgba(59,130,246,0.12)":"rgba(239,68,68,0.07)",color:accent,fontWeight:700,fontSize:12}}>
                  🫀 {medical.diagnosis}
                </span>
              )}
              {personal.age && (
                <span style={{padding:"3px 12px",borderRadius:20,background:dark?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.04)",color:textSec,fontWeight:700,fontSize:12}}>
                  🎂 {personal.age} {t.yrs}
                </span>
              )}
              {personal.phone && (
                <span style={{padding:"3px 12px",borderRadius:20,background:dark?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.04)",color:textSec,fontWeight:700,fontSize:12}}>
                  📱 {personal.phone}
                </span>
              )}
            </div>
          </div>

          {/* ECG strip */}
          <div style={{
            flex:"0 0 270px",minWidth:0,padding:"13px 15px",
            background:dark?"rgba(59,130,246,0.05)":"rgba(239,68,68,0.03)",
            borderRadius:14,border:`1px solid ${border}`,
          }}>
            <div style={{fontSize:11,fontWeight:700,color:textSec,marginBottom:5,textTransform:"uppercase",letterSpacing:"0.8px"}}>
              {t.ecgLive}
            </div>
            <ECGLine dark={dark}/>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:11,color:textSec}}>
              <span style={{color:accent,fontWeight:700,animation:"blink 1.8s infinite"}}>♥ {t.normalRhythm}</span>
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div style={{
          display:"flex",gap:5,marginTop:16,
          background:dark?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.03)",
          borderRadius:14,padding:4,border:`1px solid ${border}`,
          animation:mounted?"fadeIn 0.7s 0.15s both ease":"none",overflowX:"auto",
        }}>
          {tabs.map(tab=>(
            <button key={tab.id} className="tab-btn" onClick={()=>setActiveTab(tab.id)} style={{
              flex:1,padding:"10px 6px",borderRadius:10,border:"none",
              background:activeTab===tab.id
                ?(dark?"linear-gradient(135deg,#1e3a8a,#3b82f6)":"linear-gradient(135deg,#ef4444,#dc2626)")
                :"transparent",
              color:activeTab===tab.id?"white":textSec,
              fontWeight:700,fontSize:13,cursor:"pointer",transition:"all 0.3s",
              boxShadow:activeTab===tab.id?`0 6px 18px ${dark?"rgba(59,130,246,0.4)":"rgba(239,68,68,0.3)"}`:"none",
              whiteSpace:"nowrap",display:"flex",alignItems:"center",justifyContent:"center",gap:5,
            }}>
              <span>{tab.icon}</span>{tab.label}
            </button>
          ))}
        </div>

        {/* ── Tab Content ── */}
        <div style={{marginTop:14,animation:"fadeIn 0.35s ease",minHeight:300}}>

          {/* PERSONAL INFO */}
          {activeTab==="personal" && (
            <div style={{background:cardBg,borderRadius:20,border:`1px solid ${border}`,padding:"28px 30px",
              boxShadow:dark?"0 10px 40px rgba(0,0,0,0.3)":"0 10px 40px rgba(0,0,0,0.04)"}}>
              <div style={{fontWeight:800,fontSize:18,color:textPrimary,marginBottom:22,display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:22}}>👤</span>{t.personalInfo}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"18px 28px"}}>
                {[
                  [t.name,           "name",      t.namePh,      "✏️"],
                  [t.dob,            "dob",       t.dobPh,       "📅"],
                  [t.age,            "age",       t.agePh,       "🎂"],
                  [t.gender,         "gender",    t.genderPh,    "👤"],
                  [t.phone,          "phone",     t.phonePh,     "📱"],
                  [t.bloodType,      "bloodType", t.bloodPh,     "🩸"],
                  [t.address,        "address",   t.addressPh,   "📍"],
                  [t.emergencyContact,"emergency",t.emergencyPh, "🚨"],
                ].map(([label,key,ph,icon],i)=>(
                  <div key={key} style={{animation:`fadeIn 0.4s ${i*0.05}s both ease`}}>
                    <div style={{fontSize:11,color:textSec,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.6px",marginBottom:6}}>
                      {icon} {label}
                    </div>
                    <input style={inputStyle} placeholder={ph} value={personal[key]}
                      onChange={setP(key)} onFocus={focusIn} onBlur={focusOut}/>
                  </div>
                ))}
              </div>
              <button className="save-btn" onClick={saveProfile} disabled={isSyncing} style={{
                marginTop:24,padding:"12px 32px",
                background:dark?"linear-gradient(135deg,#1e3a8a,#3b82f6)":"linear-gradient(135deg,#ef4444,#dc2626)",
                color:"white",border:"none",borderRadius:12,fontWeight:800,fontSize:15,cursor:"pointer",
                opacity:isSyncing?0.75:1,
                boxShadow:`0 8px 24px ${dark?"rgba(59,130,246,0.35)":"rgba(239,68,68,0.35)"}`,transition:"all 0.3s",
              }}>💾 {t.saveProfile}</button>
            </div>
          )}

          {/* MEDICAL INFO */}
          {activeTab==="medical" && (
            <div style={{background:cardBg,borderRadius:20,border:`1px solid ${border}`,padding:"28px 30px",
              boxShadow:dark?"0 10px 40px rgba(0,0,0,0.3)":"0 10px 40px rgba(0,0,0,0.04)"}}>
              <div style={{fontWeight:800,fontSize:18,color:textPrimary,marginBottom:22,display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:22}}>🩺</span>{t.medicalInfo}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"18px 28px"}}>
                {[
                  [t.diagnosis,       "diagnosis",  t.diagnosisPh, "🫀"],
                  [t.bp,              "bp",         t.bpPh,        "💉"],
                  [t.cholesterol,     "cholesterol",t.cholPh,      "🧪"],
                  [t.ejectionFraction,"ef",         t.efPh,        "💙"],
                  [t.lastECG,         "lastECG",    t.lastECGPh,   "📈"],
                  [t.nextAppt,        "nextAppt",   t.nextApptPh,  "📆"],
                  [t.doctor,          "doctor",     t.doctorPh,    "👨‍⚕️"],
                ].map(([label,key,ph,icon],i)=>(
                  <div key={key} style={{animation:`fadeIn 0.4s ${i*0.05}s both ease`}}>
                    <div style={{fontSize:11,color:textSec,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.6px",marginBottom:6}}>
                      {icon} {label}
                    </div>
                    <input style={inputStyle} placeholder={ph} value={medical[key]}
                      onChange={setM(key)} onFocus={focusIn} onBlur={focusOut}/>
                  </div>
                ))}
              </div>
              <button className="save-btn" onClick={saveProfile} disabled={isSyncing} style={{
                marginTop:24,padding:"12px 32px",
                background:dark?"linear-gradient(135deg,#1e3a8a,#3b82f6)":"linear-gradient(135deg,#ef4444,#dc2626)",
                color:"white",border:"none",borderRadius:12,fontWeight:800,fontSize:15,cursor:"pointer",
                opacity:isSyncing?0.75:1,
                boxShadow:`0 8px 24px ${dark?"rgba(59,130,246,0.35)":"rgba(239,68,68,0.35)"}`,transition:"all 0.3s",
              }}>💾 {t.saveProfile}</button>
            </div>
          )}

          {/* MEDICATIONS */}
          {activeTab==="meds" && (
            <div style={{background:cardBg,borderRadius:20,border:`1px solid ${border}`,padding:"28px 30px",
              boxShadow:dark?"0 10px 40px rgba(0,0,0,0.3)":"0 10px 40px rgba(0,0,0,0.04)"}}>
              <div style={{fontWeight:800,fontSize:18,color:textPrimary,marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
                <span style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:22}}>💊</span>{t.medications}</span>
                <button onClick={()=>setShowModal(true)} style={{
                  padding:"9px 20px",
                  background:dark?"rgba(59,130,246,0.12)":"rgba(239,68,68,0.08)",
                  border:`1.5px solid ${accent}`,borderRadius:10,
                  color:accent,fontWeight:700,fontSize:13,cursor:"pointer",transition:"all 0.3s",
                }}>{t.addMed}</button>
              </div>

              {meds.length === 0 ? (
                <div style={{
                  textAlign:"center",padding:"44px 20px",color:textSec,fontSize:14,fontWeight:600,
                  border:`2px dashed ${dark?"#1e3a6e":"#fecaca"}`,borderRadius:14,
                }}>
                  <div style={{fontSize:44,marginBottom:12}}>💊</div>
                  <div style={{marginBottom:16}}>{t.noMeds}</div>
                  <button onClick={()=>setShowModal(true)} style={{
                    padding:"10px 24px",
                    background:dark?"linear-gradient(135deg,#1e3a8a,#3b82f6)":"linear-gradient(135deg,#ef4444,#dc2626)",
                    color:"white",border:"none",borderRadius:10,fontWeight:700,fontSize:13,cursor:"pointer",
                    boxShadow:`0 6px 18px ${dark?"rgba(59,130,246,0.3)":"rgba(239,68,68,0.25)"}`,
                  }}>{t.addMed}</button>
                </div>
              ) : (
                <>
                  <div style={{
                    display:"grid",gridTemplateColumns:"2fr 1fr 2fr 1fr 1fr 90px",
                    padding:"9px 14px",borderRadius:8,marginBottom:8,
                    background:dark?"rgba(59,130,246,0.06)":"rgba(239,68,68,0.04)",
                    fontSize:11,fontWeight:800,color:textSec,textTransform:"uppercase",letterSpacing:"0.5px",
                  }}>
                    {[t.medName,t.dose,t.freq,t.since,t.status,""].map((h,i)=><span key={i}>{h}</span>)}
                  </div>
                  {meds.map((med,i)=>(
                    <div key={i} style={{
                      display:"grid",gridTemplateColumns:"2fr 1fr 2fr 1fr 1fr 90px",
                      padding:"12px 14px",borderRadius:10,marginBottom:6,
                      border:`1px solid ${dark?"rgba(59,130,246,0.1)":"rgba(239,68,68,0.08)"}`,
                      transition:"all 0.25s",animation:`fadeIn 0.4s ${i*0.06}s both ease`,
                      alignItems:"center",
                    }}>
                      <span style={{fontWeight:700,fontSize:14,color:textPrimary,display:"flex",alignItems:"center",gap:6}}>
                        <span>💊</span>{med.name}
                      </span>
                      <span style={{fontWeight:700,fontSize:13,color:accent}}>{med.dose}</span>
                      <span style={{fontSize:13,color:textSec,fontWeight:600}}>{med.freq}</span>
                      <span style={{fontSize:13,color:textSec,fontWeight:600}}>{med.since}</span>
                      <span style={{
                        display:"inline-block",padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:800,
                        background:dark?"rgba(34,197,94,0.12)":"rgba(34,197,94,0.1)",color:"#22c55e",
                      }}>● {med.status}</span>
                      <button className="del-btn" onClick={()=>delMed(i)} style={{
                        padding:"5px 10px",borderRadius:8,border:"none",
                        background:dark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)",
                        color:textSec,fontSize:12,fontWeight:700,cursor:"pointer",transition:"all 0.25s",
                      }}>{t.deleteMed}</button>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {/* UPLOADS */}
          {activeTab==="uploads" && (
            <div style={{background:cardBg,borderRadius:20,border:`1px solid ${border}`,padding:"28px 30px",
              boxShadow:dark?"0 10px 40px rgba(0,0,0,0.3)":"0 10px 40px rgba(0,0,0,0.04)"}}>
              <div style={{fontWeight:800,fontSize:18,color:textPrimary,marginBottom:22,display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:22}}>📋</span>{t.uploads}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
                <div>
                  <div style={{fontWeight:800,fontSize:15,color:textPrimary,marginBottom:12,display:"flex",alignItems:"center",gap:6}}>
                    <span>📈</span>{t.uploadECG}
                  </div>
                  <UploadZone label={t.uploadECG} files={ecgFiles}
                    onUpload={f=>{setEcgFiles(p=>[...p,...f]);showToast(t.fileSaved);}} dark={dark} t={t}/>
                </div>
                <div>
                  <div style={{fontWeight:800,fontSize:15,color:textPrimary,marginBottom:12,display:"flex",alignItems:"center",gap:6}}>
                    <span>🧬</span>{t.uploadScans}
                  </div>
                  <UploadZone label={t.uploadScans} files={scanFiles}
                    onUpload={f=>{setScanFiles(p=>[...p,...f]);showToast(t.fileSaved);}} dark={dark} t={t}/>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{textAlign:"center",marginTop:28,color:textSec,fontSize:12,fontWeight:600}}>
          <div style={{fontSize:24,animation:beat?"heartbeat 0.8s ease-in-out infinite":"none",display:"inline-block",
            filter:dark?"drop-shadow(0 0 10px rgba(59,130,246,0.8))":"drop-shadow(0 0 8px rgba(239,68,68,0.6))"}}>❤️</div>
          <div style={{marginTop:5}}>Heart Smart Care © 2026 · Cardiac Care Platform</div>
        </div>
      </div>
    </div>
  );
}

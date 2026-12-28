import { useEffect, useState } from "react";
import "./index.css";
import "./extra.css";
import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from "firebase/firestore";
import { db } from "./firebase";
import AdminPage from "./AdminPage";
import { LANGS, UI, pick } from "./i18n";
import { DEFAULT_FIELDS, STARTER_PROGRAMS, STARTER_SCHEDULE } from "./starterData";

/* ---------- helpers ---------- */

const byOrder = (a, b) => (Number(a.order) || 999) - (Number(b.order) || 999);
const LOCALES = { en: "en-IN", te: "te-IN", kn: "kn-IN" };
const makeT = (lang) => (key) => UI[lang]?.[key] ?? UI.en[key] ?? key;
const lines = (text) => String(text || "").split("\n").map((s) => s.trim()).filter(Boolean);
const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const refOf = (id) => id.slice(0, 8).toUpperCase();
const todayIso = () => new Date().toLocaleDateString("en-CA");

const fmtDate = (value, lang) => {
  if (!value) return "";
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString(LOCALES[lang] || "en-IN", { day: "numeric", month: "long", year: "numeric" });
};

// Live list of Published documents (the Firestore rules only let the public read Published items).
function usePublished(name) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const q = query(collection(db, name), where("status", "==", "Published"));
    return onSnapshot(
      q,
      (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (error) => {
        console.error(`Could not load ${name}:`, error);
        setItems([]);
      }
    );
  }, [name]);
  return items;
}

/* ---------- small shared pieces ---------- */

function LangSwitch({ lang, setLang, t }) {
  return (
    <div className="lang-switch" role="group" aria-label={t("langLabel")}>
      {LANGS.map((l) => (
        <button key={l.code} type="button" className={lang === l.code ? "active" : ""} onClick={() => setLang(l.code)}>
          {l.label}
        </button>
      ))}
    </div>
  );
}

function SuccessCard({ icon = "🙏", eyebrow, title, onBack, t, children }) {
  return (
    <section className="volunteer-form-section section">
      <div className="registration-result">
        <div className="result-icon">{icon}</div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {children}
        <button className="primary-button" onClick={onBack}>{t("returnWebsite")}</button>
      </div>
    </section>
  );
}

/* ---------- volunteer registration (existing collection) ---------- */

function VolunteerRegistration({ onBack, t }) {
  const [form, setForm] = useState({
    name: "", age: "", city: "", mobile: "", sevaDate: "", sevaEndDate: "",
    participation: "Individual", groupName: "", groupSize: "2",
  });
  const [submitted, setSubmitted] = useState(false);   // <- add back
  const [saving, setSaving] = useState(false);         // <- add back

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((old) => {
      const next = { ...old, [name]: value };
      if (name === "sevaDate" && (!old.sevaEndDate || old.sevaEndDate < value)) {
        next.sevaEndDate = value;
      }
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (!/^[6-9]\d{9}$/.test(form.mobile)) { window.alert(t("aMobile")); return; }
    if (!form.age || Number(form.age) < 1 || Number(form.age) > 120) { window.alert(t("aAge")); return; } 
    if (!form.sevaEndDate || form.sevaEndDate < form.sevaDate) { window.alert(t("aEndDate")); return; }
    if (form.participation === "Group" && !form.groupName.trim()) { window.alert(t("aGroup")); return; }
    if (form.participation === "Group" && Number(form.groupSize) < 2) { window.alert(t("aGroupSize")); return; }

    setSaving(true);
    try {
      await addDoc(collection(db, "Chaturmasya_volunteer_registrations"), {
  name: form.name.trim(),
  age: Number(form.age),
  city: form.city.trim(),
  mobile: form.mobile.trim(),
  sevaDate: form.sevaDate,
  sevaEndDate: form.sevaEndDate,        // <- add this line here
  participation: form.participation,
  groupName: form.participation === "Group" ? form.groupName.trim() : "",
  groupSize: form.participation === "Group" ? Number(form.groupSize) : 1,
  status: "Pending",
  createdAt: serverTimestamp(),
});
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Firestore save failed:", error);
      window.alert(`${t("aFail")}${error.code || error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (submitted) {
    return (
      <SuccessCard eyebrow={t("statusEyebrow")} title={t("volDoneTitle")} onBack={onBack} t={t}>
        <p>{t("volDoneThanks")} <strong>{form.name}</strong></p>
        <p>{t("volDoneSaved")}</p>
        <div className="pending-badge">{t("pendingBadge")}</div>
        <p className="important-note">{t("importantNote")}</p>
      </SuccessCard>
    );
  }

  return (
    <section className="volunteer-form-section section">
      <div className="section-heading">
        <span className="eyebrow">{t("volPageEyebrow")}</span>
        <h1>{t("volPageTitle")}</h1>
        <p>{t("volPageText")}</p>
      </div>
      <form className="volunteer-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>{t("fName")}
            <input name="name" value={form.name} onChange={updateField} placeholder={t("fNamePh")} maxLength={100} autoComplete="name" required />
          </label>
          <label>{t("fAge")}
            <input type="number" name="age" value={form.age} onChange={updateField} min="1" max="120" placeholder={t("fAgePh")} required />
          </label>
          <label>{t("fCity")}
            <input name="city" value={form.city} onChange={updateField} placeholder={t("fCityPh")} maxLength={100} autoComplete="address-level2" required />
          </label>
          <label>{t("fMobile")}
            <input type="tel" name="mobile" value={form.mobile} onChange={updateField} placeholder={t("fMobilePh")} inputMode="numeric" maxLength={10} pattern="[6-9][0-9]{9}" title={t("fMobileTitle")} autoComplete="tel-national" required />
          </label>
          <label>{t("fSevaDate")}
  <input type="date" name="sevaDate" value={form.sevaDate} onChange={updateField} min={todayIso()} required />
</label>
<label>{t("fSevaEndDate")}
  <input type="date" name="sevaEndDate" value={form.sevaEndDate} onChange={updateField} min={form.sevaDate || todayIso()} required />
</label>
          <label>{t("fPart")}
            <select name="participation" value={form.participation} onChange={updateField} required>
              <option value="Individual">{t("fInd")}</option>
              <option value="Group">{t("fGrp")}</option>
            </select>
          </label>
          {form.participation === "Group" && (
            <>
              <label>{t("fGrpName")}
                <input name="groupName" value={form.groupName} onChange={updateField} maxLength={100} required />
              </label>
              <label>{t("fGrpSize")}
                <input type="number" name="groupSize" value={form.groupSize} onChange={updateField} min="2" max="100" required />
              </label>
            </>
          )}
        </div>
        <div className="approval-notice">
          <strong>{t("apprTitle")}</strong>
          <p>{t("apprText")}</p>
        </div>
        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onBack}>{t("cancel")}</button>
          <button type="submit" className="primary-button" disabled={saving}>{saving ? t("saving") : t("submit")}</button>
        </div>
      </form>
    </section>
  );
}

/* ---------- seva registration (any programme) ---------- */

function SevaForm({ program, path, lang, t, onDone }) {
  const fields = { ...DEFAULT_FIELDS, ...(program.fields || {}) };
  const [form, setForm] = useState({
    name: "", city: "", mobile: "", preferredDate: "", participants: "1", gotra: "", notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [doneRef, setDoneRef] = useState("");

  const update = (event) => {
    const { name, value } = event.target;
    setForm((old) => ({ ...old, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (!/^[6-9]\d{9}$/.test(form.mobile)) { window.alert(t("aMobile")); return; }

    setSaving(true);
    try {
      const docRef = await addDoc(collection(db, "registrations"), {
        type: "seva",
        sevaDate: form.sevaDate,
        programId: program.id,
        programTitle: pick(program.title, "en"),
        programPath: path,
        name: form.name.trim(),
        city: form.city.trim(),
        mobile: form.mobile.trim(),
        preferredDate: fields.date ? form.preferredDate : "",
        participants: fields.participants ? Number(form.participants) || 1 : 1,
        gotra: fields.gotra ? form.gotra.trim() : "",
        notes: fields.notes ? form.notes.trim() : "",
        language: lang,
        status: "Pending",
        createdAt: serverTimestamp(),
      });
      setDoneRef(refOf(docRef.id));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Registration failed:", error);
      window.alert(`${t("aFail")}${error.code || error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (doneRef) {
    const bring = lines(pick(program.itemsToCarry, lang));
    return (
      <SuccessCard eyebrow={t("okEyebrow")} title={t("okTitle")} onBack={onDone} t={t}>
        <p>{t("okText")} <strong>{form.name}</strong></p>
        <p className="success-line">{t("okFor")}: <strong>{pick(program.title, lang)}</strong></p>
        <p className="success-line">{t("okRef")}</p>
        <div className="success-ref">{doneRef}</div>
        <p>{t("okPending")}</p>
        {bring.length > 0 && (
          <div className="success-bring">
            <strong>{t("okBring")}</strong>
            <ul>{bring.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>
        )}
      </SuccessCard>
    );
  }

  return (
    <form className="volunteer-form" onSubmit={submit}>
      <div className="form-grid">
        <label>{t("fName")}
          <input name="name" value={form.name} onChange={update} placeholder={t("fNamePh")} maxLength={100} autoComplete="name" required />
        </label>
        <label>{t("fMobile")}
          <input type="tel" name="mobile" value={form.mobile} onChange={update} placeholder={t("fMobilePh")} inputMode="numeric" maxLength={10} pattern="[6-9][0-9]{9}" title={t("fMobileTitle")} autoComplete="tel-national" required />
        </label>
        <label>{t("fCity")}
          <input name="city" value={form.city} onChange={update} placeholder={t("fCityPh")} maxLength={100} autoComplete="address-level2" required />
        </label>
        {fields.date && (
          <label>{t("fDate")} *
            <input type="date" name="preferredDate" value={form.preferredDate} onChange={update} min={todayIso()} required />
          </label>
        )}
        {fields.participants && (
          <label>{t("fPeople")}
            <input type="number" name="participants" value={form.participants} onChange={update} min="1" max="100" />
          </label>
        )}
        {fields.gotra && (
          <label>{t("fGotra")}
            <input name="gotra" value={form.gotra} onChange={update} maxLength={100} />
          </label>
        )}
        {fields.notes && (
          <label className="full">{t("fNotes")}
            <textarea name="notes" rows={3} maxLength={500} value={form.notes} onChange={update} />
          </label>
        )}
      </div>
      <div className="form-actions">
        <button type="submit" className="primary-button" disabled={saving}>{saving ? t("saving") : t("submit")}</button>
      </div>
    </form>
  );
}

/* ---------- programme page (sub-programmes, details, items to bring, registration) ---------- */

function ProgramPage({ program, all, lang, t, goProgram, goHome, openVolunteer, goSection }) {
  const children = all.filter((p) => p.parentId === program.id).sort(byOrder);
  const parent = all.find((p) => p.id === program.parentId);
  const path = parent ? `${pick(parent.title, "en")} › ${pick(program.title, "en")}` : pick(program.title, "en");
  const bring = lines(pick(program.itemsToCarry, lang));
  const mode = program.mode || "register";
  const details = [
    [t("pgDate"), fmtDate(program.date, lang)],
    [t("pgTime"), program.time],
    [t("pgVenue"), program.venue],
    [t("pgPerf"), program.performers],
  ].filter(([, value]) => value);

  return (
    <section className="program-page">
      <div className="pp-wrap">
        <button className="secondary-button pp-back" onClick={() => (parent ? goProgram(parent.id) : goHome())}>
          {parent ? `← ${pick(parent.title, lang)}` : t("backHome")}
        </button>

        <div className="pp-head">
          <div className="pp-icon">{program.icon}</div>
          <h1>{pick(program.title, lang)}</h1>
          <p className="pp-desc">{pick(program.description, lang)}</p>
        </div>

        {details.length > 0 && (
          <div className="pp-details">
            {details.map(([label, value]) => (
              <div className="pp-detail" key={label}><small>{label}</small><span>{value}</span></div>
            ))}
          </div>
        )}

        {children.length > 0 ? (
          <>
            <h2 className="pp-section-title">{t("pgChoose")}</h2>
            <div className="pp-grid">
              {children.map((c) => (
                <article className="program-card" key={c.id}>
                  <div className="program-top"><span className="program-icon">{c.icon}</span></div>
                  <h3>{pick(c.title, lang)}</h3>
                  <p>{pick(c.description, lang)}</p>
                  <button className="text-button" onClick={() => goProgram(c.id)}>{t("openProgram")} <span>→</span></button>
                </article>
              ))}
            </div>
          </>
        ) : (
          <>
            {bring.length > 0 && (
              <div className="bring-box">
                <h3>{t("pgBring")}</h3>
                <p>{t("pgBringNote")}</p>
                <ul>{bring.map((item, i) => <li key={i}>{item}</li>)}</ul>
              </div>
            )}

            {mode === "register" && program.registrationOpen !== false && (
              <>
                <h2 className="pp-form-title">{t("pgRegister")}</h2>
                <SevaForm key={program.id} program={program} path={path} lang={lang} t={t} onDone={goHome} />
              </>
            )}
            {mode === "register" && program.registrationOpen === false && <p className="pp-note">{t("pgClosed")}</p>}
            {mode === "info" && <p className="pp-note">{t("pgInfo")}</p>}
            {mode === "volunteer" && (
              <p style={{ textAlign: "center" }}>
                <button className="primary-button" onClick={openVolunteer}>{t("volunteerCta")} →</button>
              </p>
            )}
            {mode === "dhana" && (
              <p style={{ textAlign: "center" }}>
                <button className="primary-button" onClick={() => goSection("donations")}>{t("dhanaCta")} →</button>
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/* ---------- Dhana pledge ---------- */

function DhanaPledge({ item, lang, t, onBack }) {
  const amounts = (item.amounts || []).map(Number).filter((n) => n > 0);
  const [selected, setSelected] = useState(amounts[0] ? String(amounts[0]) : "");
  const [custom, setCustom] = useState("");
  const [form, setForm] = useState({ name: "", city: "", mobile: "" });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((old) => ({ ...old, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    const amount = custom ? Number(custom) : Number(selected);
    if (!(amount > 0)) { window.alert(t("aAmount")); return; }
    if (!/^[6-9]\d{9}$/.test(form.mobile)) { window.alert(t("aMobile")); return; }

    setSaving(true);
    try {
      const docRef = await addDoc(collection(db, "registrations"), {
        type: "dhana",
        programId: item.id,
        programTitle: pick(item.title, "en"),
        programPath: pick(item.title, "en"),
        amount,
        name: form.name.trim(),
        city: form.city.trim(),
        mobile: form.mobile.trim(),
        language: lang,
        status: "Pending",
        createdAt: serverTimestamp(),
      });
      setDone({ ref: refOf(docRef.id), amount });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Pledge failed:", error);
      window.alert(`${t("aFail")}${error.code || error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <SuccessCard eyebrow={t("okEyebrow")} title={t("dOkTitle")} onBack={onBack} t={t}>
        <p className="success-line">{pick(item.title, lang)}</p>
        <p className="success-line">{t("dOkAmount")}: <strong>{rupees(done.amount)}</strong></p>
        <p className="success-line">{t("okRef")}</p>
        <div className="success-ref">{done.ref}</div>
        <p>{t("dOkText")}</p>
      </SuccessCard>
    );
  }

  return (
    <section className="program-page">
      <div className="pp-wrap">
        <button className="secondary-button pp-back" onClick={onBack}>{t("backHome")}</button>
        <div className="pp-head">
          <div className="pp-icon">{item.icon || "🙏"}</div>
          <h1>{pick(item.title, lang)}</h1>
          <p className="pp-desc">{pick(item.description, lang)}</p>
        </div>
        <form className="volunteer-form" onSubmit={submit}>
          <div className="pledge-amounts">
            <h3>{t("dhFrom")}</h3>
            <div className="amount-chips">
              {amounts.map((a) => (
                <button
                  type="button"
                  key={a}
                  className={!custom && selected === String(a) ? "amount-chip selected" : "amount-chip"}
                  onClick={() => { setSelected(String(a)); setCustom(""); }}
                >
                  {rupees(a)}
                </button>
              ))}
            </div>
          </div>
          <div className="form-grid">
            {(item.allowCustom !== false || amounts.length === 0) && (
              <label className="full">{t("dhOther")}
                <input type="number" min="1" value={custom} onChange={(e) => setCustom(e.target.value)} />
              </label>
            )}
            <label>{t("fName")}
              <input name="name" value={form.name} onChange={update} placeholder={t("fNamePh")} maxLength={100} autoComplete="name" required />
            </label>
            <label>{t("fMobile")}
              <input type="tel" name="mobile" value={form.mobile} onChange={update} placeholder={t("fMobilePh")} inputMode="numeric" maxLength={10} pattern="[6-9][0-9]{9}" title={t("fMobileTitle")} autoComplete="tel-national" required />
            </label>
            <label>{t("fCity")}
              <input name="city" value={form.city} onChange={update} placeholder={t("fCityPh")} maxLength={100} autoComplete="address-level2" required />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="primary-button" disabled={saving}>{saving ? t("saving") : `${t("dhPledge")} →`}</button>
          </div>
        </form>
      </div>
    </section>
  );
}

/* ---------- app ---------- */

function App() {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem("cv-lang") || "en";
    } catch {
      return "en";
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState(() =>
    window.location.hash === "#/admin" ? { name: "admin" } : { name: "home" }
  );

  const published = usePublished("programs");
  const dhanaItems = usePublished("dhana_items").sort(byOrder);
  const scheduleItems = usePublished("schedule");

  const t = makeT(lang);
  const setLang = (code) => {
    setLangState(code);
    try { localStorage.setItem("cv-lang", code); } catch { /* ignore */ }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Until the admin publishes programmes, show the built-in starter list.
  const allPrograms = published.length ? published : STARTER_PROGRAMS;
  const topPrograms = allPrograms.filter((p) => !p.parentId).sort(byOrder);
  const schedule = (scheduleItems.length ? scheduleItems : STARTER_SCHEDULE).slice().sort(byOrder);

  const goTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const goHome = () => {
    if (window.location.hash === "#/admin") window.history.replaceState(null, "", window.location.pathname);
    setView({ name: "home" });
    setMenuOpen(false);
    goTop();
  };
  const goProgram = (id) => { setView({ name: "program", id }); setMenuOpen(false); goTop(); };
  const openVolunteer = () => { setView({ name: "volunteer" }); setMenuOpen(false); goTop(); };
  const openDhana = (id) => { setView({ name: "dhana", id }); goTop(); };
  const goSection = (id) => {
    setView({ name: "home" });
    setMenuOpen(false);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 80);
  };

  const wrap = (children, announce) => (
    <div className="website" data-lang={lang}>
      {announce && <div className="announcement">{announce}</div>}
      {children}
    </div>
  );

  const simpleHeader = (
    <header className="header">
      <button className="brand brand-button" onClick={goHome}>
        <span className="brand-icon">🪷</span>
        <span><strong>{t("heroT1")}{t("heroT2")}</strong><small>{t("brandSub")}</small></span>
      </button>
      <LangSwitch lang={lang} setLang={setLang} t={t} />
      <button className="secondary-button" onClick={goHome}>{t("backHome")}</button>
    </header>
  );

  const simpleFooter = (
    <footer className="footer">
      <div className="footer-brand"><span>🪷</span><strong>{t("heroT1")}{t("heroT2")}</strong></div>
      <p>{t("footTag")}</p>
    </footer>
  );

  if (view.name === "admin") {
    return (
      <div className="website" data-lang="en">
        <header className="header">
          <button className="brand brand-button" onClick={goHome}>
            <span className="brand-icon">🪷</span>
            <span><strong>Chaturmasya Vratam</strong><small>Admin Console</small></span>
          </button>
        </header>
        <main><AdminPage onBack={goHome} /></main>
      </div>
    );
  }

  if (view.name === "volunteer") {
    return wrap(
      <>
        {simpleHeader}
        <main><VolunteerRegistration onBack={goHome} t={t} /></main>
        {simpleFooter}
      </>,
      t("announceVolunteer")
    );
  }

  if (view.name === "program") {
    const program = allPrograms.find((p) => p.id === view.id);
    return wrap(
      <>
        {simpleHeader}
        <main>
          {program ? (
            <ProgramPage
              program={program}
              all={allPrograms}
              lang={lang}
              t={t}
              goProgram={goProgram}
              goHome={goHome}
              openVolunteer={openVolunteer}
              goSection={goSection}
            />
          ) : (
            <section className="program-page"><p className="pp-note">{t("pgNone")}</p></section>
          )}
        </main>
        {simpleFooter}
      </>
    );
  }

  if (view.name === "dhana") {
    const item = dhanaItems.find((d) => d.id === view.id);
    return wrap(
      <>
        {simpleHeader}
        <main>
          {item ? (
            <DhanaPledge item={item} lang={lang} t={t} onBack={() => goSection("donations")} />
          ) : (
            <section className="program-page"><p className="pp-note">{t("dhNone")}</p></section>
          )}
        </main>
        {simpleFooter}
      </>
    );
  }

  const cardLabel = (p) => {
    if (allPrograms.some((c) => c.parentId === p.id)) return t("openProgram");
    const mode = p.mode || "register";
    if (mode === "volunteer") return t("volunteerCta");
    if (mode === "dhana") return t("dhanaCta");
    if (mode === "info") return t("infoCta");
    return t("openProgram");
  };

  const cardAction = (p) => {
    const hasKids = allPrograms.some((c) => c.parentId === p.id);
    if (!hasKids && p.mode === "volunteer") return openVolunteer();
    if (!hasKids && p.mode === "dhana") return goSection("donations");
    return goProgram(p.id);
  };
  


  
  return wrap(
  <>
    {/* Sri Venkateswara Swamy Image Banner */}
   <div className="deity-banner">
  <img
    src="/images/Rama.png"
    alt="Sri Venkateswara Swamy"
  />
</div>
     
      <header className="header">
        <a className="brand" href="#home" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon">🪷</span>
          <span><strong>{t("heroT1")}{t("heroT2")}</strong><small>{t("brandSub")}</small></span>
        </a>
        <LangSwitch lang={lang} setLang={setLang} t={t} />
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-expanded={menuOpen}>☰</button>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          <a href="#home" onClick={() => setMenuOpen(false)}>{t("navHome")}</a>
          <a href="#programs" onClick={() => setMenuOpen(false)}>{t("navPrograms")}</a>
          <a href="#schedule" onClick={() => setMenuOpen(false)}>{t("navSchedule")}</a>
          <a href="#volunteers" onClick={() => setMenuOpen(false)}>{t("navVolunteers")}</a>
          <a href="#donations" onClick={() => setMenuOpen(false)}>{t("navDhana")}</a>
          <button className="nav-button" onClick={() => goSection("contact")}>{t("navContact")}</button>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">{t("heroEyebrow")}</span>
            <h1>{t("heroT1")}<span>{t("heroT2")}</span></h1>
            <p className="hero-subtitle">{t("heroSub")}</p>
            <p className="hero-description">{t("heroDesc")}</p>
            <div className="hero-actions">
              <button className="primary-button" onClick={() => goSection("programs")}>{t("exploreSevas")} <span>→</span></button>
              <button className="secondary-button" onClick={() => goSection("schedule")}>{t("viewSchedule")}</button>
            </div>
            <div className="hero-note"><span>🪔</span><span>{t("heroNote")}</span></div>
          </div>
          <div className="hero-photo">
  <img src="/images/swamiji.jpg" alt="Swamiji" />
</div>
        </section>

        <section className="intro section" id="about">
          <div className="section-heading">
            <span className="eyebrow">{t("aboutEyebrow")}</span>
            <h2>{t("aboutTitle")}</h2>
            <p>{t("aboutText")}</p>
          </div>
          <div className="feature-grid">
            <article className="feature-card"><span className="feature-icon">🙏</span><h3>{t("f1t")}</h3><p>{t("f1d")}</p></article>
            <article className="feature-card"><span className="feature-icon">🗓️</span><h3>{t("f2t")}</h3><p>{t("f2d")}</p></article>
            <article className="feature-card"><span className="feature-icon">🤝</span><h3>{t("f3t")}</h3><p>{t("f3d")}</p></article>
          </div>
        </section>

        <section className="program-section section" id="programs">
          <div className="section-heading">
            <span className="eyebrow">{t("progEyebrow")}</span>
            <h2>{t("progTitle")}</h2>
            <p>{t("progText")}</p>
          </div>
          <div className="program-grid">
            {topPrograms.map((p) => (
              <article className="program-card" key={p.id}>
                <div className="program-top"><span className="program-icon">{p.icon}</span></div>
                <h3>{pick(p.title, lang)}</h3>
                <p>{pick(p.description, lang)}</p>
                <button className="text-button" onClick={() => cardAction(p)}>{cardLabel(p)} <span>→</span></button>
              </article>
            ))}
          </div>
          <p className="coming-note">{t("progNote")}</p>
        </section>

        <section className="schedule-section section" id="schedule">
          <div className="section-heading">
            <span className="eyebrow">{t("schedEyebrow")}</span>
            <h2>{t("schedTitle")}</h2>
            <p>{t("schedText")}</p>
          </div>
          <div className="schedule-list">
            {schedule.map((item, index) => (
              <article className="schedule-item" key={item.id}>
                <div className="schedule-number">{String(index + 1).padStart(2, "0")}</div>
                <div className="schedule-time">{pick(item.time, lang)}</div>
                <div className="schedule-details"><h3>{pick(item.title, lang)}</h3><p>{pick(item.note, lang)}</p></div>
                <span className="schedule-symbol">✦</span>
              </article>
            ))}
          </div>
        </section>

        <section className="volunteer-section section" id="volunteers">
          <div className="volunteer-content">
            <span className="eyebrow">{t("volEyebrow")}</span>
            <h2>{t("volTitle")}</h2>
            <p>{t("volText")}</p>
            <button className="light-button" onClick={openVolunteer}>{t("volunteerCta")} <span>→</span></button>
          </div>
          <div className="volunteer-symbol">🤝</div>
        </section>

        <section className="donation-section section" id="donations">
          <div className="section-heading">
            <span className="eyebrow">{t("dhEyebrow")}</span>
            <h2>{t("dhTitle")}</h2>
            <p>{t("dhText")}</p>
          </div>
          {dhanaItems.length === 0 ? (
            <div className="donation-card"><span className="donation-icon">🙏</span><p>{t("dhNone")}</p></div>
          ) : (
            <div className="dhana-grid">
              {dhanaItems.map((d) => (
                <article className="dhana-item" key={d.id}>
                  <span className="program-icon">{d.icon || "🙏"}</span>
                  <h3>{pick(d.title, lang)}</h3>
                  <p>{pick(d.description, lang)}</p>
                  {(d.amounts || []).length > 0 && (
                    <div className="amount-chips">
                      {d.amounts.map((a) => <span className="amount-chip" key={a}>{rupees(a)}</span>)}
                    </div>
                  )}
                  <button className="primary-button" onClick={() => openDhana(d.id)}>{t("dhPledge")} →</button>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="contact-section section" id="contact">
          <div className="section-heading">
            <span className="eyebrow">{t("conEyebrow")}</span>
            <h2>{t("conTitle")}</h2>
            <p>{t("conText")}</p>
          </div>
          <div className="contact-card">
            <span className="contact-icon">🪷</span>
            <h3>{t("conCard")}</h3>
            <p>{t("conSoon")}</p>
            <span className="draft-label">{t("draft")}</span>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand"><span>🪷</span><strong>{t("heroT1")}{t("heroT2")}</strong></div>
        <p>{t("footTag")}</p>
        <small>{t("footSmall")}</small>
        <div className="footer-bottom">© {new Date().getFullYear()} {t("heroT1")}{t("heroT2")}</div>
      </footer>
    </>,
    t("announce")
  );
}

export default App;

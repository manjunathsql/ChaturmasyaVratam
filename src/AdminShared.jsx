import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export const COL = {
  volunteers: "Chaturmasya_volunteer_registrations",
  registrations: "registrations",
  programs: "programs",
  dhana: "dhana_items",
  schedule: "schedule",
};

export const emptyLang = () => ({ en: "", te: "", kn: "" });

export const withLang = (value) => ({
  ...emptyLang(),
  ...(typeof value === "string" ? { en: value } : value || {}),
});

export const byOrder = (a, b) => (Number(a.order) || 999) - (Number(b.order) || 999);

// Live list of every document in a collection (admin only, per the Firestore rules).
export function useCollection(name) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    const unsub = onSnapshot(
      collection(db, name),
      (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => {
        console.error(`Could not load ${name}:`, err);
        setError(
          err.code === "permission-denied"
            ? "Access denied. Check that your admin UID is in the Firestore rules."
            : `Could not load data: ${err.code || err.message}`
        );
      }
    );
    return unsub;
  }, [name]);

  return { items, error };
}

const LANG_FIELDS = [
  ["en", "English"],
  ["te", "తెలుగు (Telugu)"],
  ["kn", "ಕನ್ನಡ (Kannada)"],
];

// One field, three languages. Empty languages fall back to English on the public site.
export function LangInputs({ label, value, onChange, multiline = false, rows = 3, hint }) {
  const v = withLang(value);
  return (
    <fieldset className="lang-inputs">
      <legend>{label}</legend>
      {hint && <small className="lang-hint">{hint}</small>}
      {LANG_FIELDS.map(([code, name]) => (
        <label key={code}>
          {name}
          {multiline ? (
            <textarea rows={rows} value={v[code]} onChange={(e) => onChange({ ...v, [code]: e.target.value })} />
          ) : (
            <input value={v[code]} onChange={(e) => onChange({ ...v, [code]: e.target.value })} />
          )}
        </label>
      ))}
    </fieldset>
  );
}

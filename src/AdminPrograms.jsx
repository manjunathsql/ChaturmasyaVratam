import { useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import { pick } from "./i18n";
import { DEFAULT_FIELDS, STARTER_PROGRAMS } from "./starterData";
import { COL, LangInputs, byOrder, emptyLang, useCollection, withLang } from "./AdminShared";

const blank = () => ({
  parentId: "",
  icon: "🙏",
  order: 50,
  status: "Published",
  mode: "register",
  registrationOpen: true,
  title: emptyLang(),
  description: emptyLang(),
  itemsToCarry: emptyLang(),
  date: "",
  time: "",
  venue: "",
  performers: "",
  fields: { ...DEFAULT_FIELDS },
});

const MODES = [
  ["register", "Registration form (devotees register)"],
  ["info", "Information only (no form)"],
  ["volunteer", "Opens the Volunteer Seva form"],
  ["dhana", "Jumps to the Dhana section"],
];

const FIELD_LABELS = [
  ["date", "Preferred date"],
  ["participants", "Number of participants"],
  ["gotra", "Gotra"],
  ["notes", "Notes"],
];

export default function AdminPrograms() {
  const { items, error } = useCollection(COL.programs);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(blank());
  const [saving, setSaving] = useState(false);

  const topLevel = items.filter((p) => !p.parentId).sort(byOrder);
  const childrenOf = (id) => items.filter((p) => p.parentId === id).sort(byOrder);
  const hasChildren = editingId ? items.some((p) => p.parentId === editingId) : false;

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setField = (key, value) => setForm((f) => ({ ...f, fields: { ...f.fields, [key]: value } }));

  const startAdd = () => {
    setEditingId("");
    setForm(blank());
    setOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startEdit = (p) => {
    const { id, createdAt, updatedAt, ...data } = p;
    setEditingId(id);
    setForm({
      ...blank(),
      ...data,
      title: withLang(data.title),
      description: withLang(data.description),
      itemsToCarry: withLang(data.itemsToCarry),
      fields: { ...DEFAULT_FIELDS, ...(data.fields || {}) },
    });
    setOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.title.en.trim()) {
      window.alert("Please enter the English title.");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, order: Number(form.order) || 50, updatedAt: serverTimestamp() };
      if (editingId) {
        await setDoc(doc(db, COL.programs, editingId), payload, { merge: true });
      } else {
        await addDoc(collection(db, COL.programs), { ...payload, createdAt: serverTimestamp() });
      }
      setOpen(false);
      setEditingId("");
    } catch (error) {
      console.error("Save failed:", error);
      window.alert(`Could not save: ${error.code || error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (p) => {
    try {
      await updateDoc(doc(db, COL.programs, p.id), {
        status: p.status === "Published" ? "Draft" : "Published",
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      window.alert(`Could not update: ${error.code || error.message}`);
    }
  };

  const remove = async (p) => {
    if (childrenOf(p.id).length) {
      window.alert("Delete or move its sub-programmes first.");
      return;
    }
    if (!window.confirm(`Delete "${pick(p.title, "en")}"? Existing registrations are kept.`)) return;
    try {
      await deleteDoc(doc(db, COL.programs, p.id));
    } catch (error) {
      window.alert(`Could not delete: ${error.code || error.message}`);
    }
  };

  const seed = async () => {
    if (!window.confirm("Load the starter programmes into the database? You can edit them afterwards.")) return;
    try {
      const batch = writeBatch(db);
      STARTER_PROGRAMS.forEach(({ id, ...data }) => {
        batch.set(doc(db, COL.programs, id), { ...data, createdAt: serverTimestamp() });
      });
      await batch.commit();
    } catch (error) {
      console.error("Seed failed:", error);
      window.alert(`Could not load starter programmes: ${error.code || error.message}`);
    }
  };

  const Row = ({ p, child }) => (
    <div className={child ? "admin-row child" : "admin-row"}>
      <span className="admin-row-icon">{p.icon}</span>
      <div className="admin-row-main">
        <strong>{pick(p.title, "en")}</strong>
        <small>
          Order {p.order ?? "—"} · {childrenOf(p.id).length ? `${childrenOf(p.id).length} sub-programmes` : p.mode || "register"}
        </small>
      </div>
      <span className={p.status === "Published" ? "admin-badge" : "admin-badge draft"}>{p.status}</span>
      <div className="admin-row-actions">
        <button className="admin-mini" onClick={() => startEdit(p)}>Edit</button>
        <button className="admin-mini" onClick={() => toggleStatus(p)}>{p.status === "Published" ? "Hide" : "Publish"}</button>
        <button className="admin-mini danger" onClick={() => remove(p)}>Delete</button>
      </div>
    </div>
  );

  return (
    <div>
      {error && <p className="admin-error">{error}</p>}
      <div className="admin-toolbar">
        <h2>Programmes & Sevas</h2>
        {items.length === 0 && (
          <button className="secondary-button" onClick={seed}>Load starter programmes</button>
        )}
        <button className="primary-button" onClick={startAdd}>＋ Add programme</button>
      </div>

      {items.length === 0 && (
        <p className="admin-msg">
          Nothing is saved yet, so the public site shows the built-in starter list. Click "Load starter programmes"
          to copy it into the database, then edit, hide or add anything you like.
        </p>
      )}

      {open && (
        <form className="admin-form" onSubmit={save}>
          <h3>{editingId ? "Edit programme" : "Add programme"}</h3>

          <div className="admin-grid2">
            <label>
              Shown under
              <select value={form.parentId} onChange={(e) => set("parentId", e.target.value)} disabled={hasChildren}>
                <option value="">— Main list (top level) —</option>
                {topLevel.filter((p) => p.id !== editingId).map((p) => (
                  <option key={p.id} value={p.id}>{pick(p.title, "en")}</option>
                ))}
              </select>
            </label>
            <label>
              Icon (emoji)
              <input value={form.icon} maxLength={4} onChange={(e) => set("icon", e.target.value)} />
            </label>
            <label>
              Display order
              <input type="number" value={form.order} onChange={(e) => set("order", e.target.value)} />
            </label>
            <label>
              Status
              <select value={form.status} onChange={(e) => set("status", e.target.value)}>
                <option value="Published">Published (visible to everyone)</option>
                <option value="Draft">Draft (hidden)</option>
              </select>
            </label>
            <label>
              What the button does
              <select value={form.mode} onChange={(e) => set("mode", e.target.value)}>
                {MODES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>

          <LangInputs label="Title" value={form.title} onChange={(v) => set("title", v)} />
          <LangInputs label="Description" value={form.description} onChange={(v) => set("description", v)} multiline />

          <div className="admin-grid2">
            <label>Date<input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} /></label>
            <label>Time<input value={form.time} placeholder="e.g. 6:00 PM" onChange={(e) => set("time", e.target.value)} /></label>
            <label>Venue<input value={form.venue} onChange={(e) => set("venue", e.target.value)} /></label>
            <label>Performers / speaker<input value={form.performers} onChange={(e) => set("performers", e.target.value)} /></label>
          </div>

          <div className="check-row">
            <label>
              <input type="checkbox" checked={form.registrationOpen} onChange={(e) => set("registrationOpen", e.target.checked)} />
              Registration is open
            </label>
          </div>

          <fieldset className="lang-inputs">
            <legend>Ask devotees for (on the registration form)</legend>
            <small className="lang-hint">Name, mobile and city are always asked.</small>
            <div className="check-row">
              {FIELD_LABELS.map(([key, label]) => (
                <label key={key}>
                  <input type="checkbox" checked={!!form.fields[key]} onChange={(e) => setField(key, e.target.checked)} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <LangInputs
            label="Items to bring"
            hint="One item per line. Shown on the programme page and again on the success screen after registering."
            value={form.itemsToCarry}
            onChange={(v) => set("itemsToCarry", v)}
            multiline
            rows={5}
          />

          <div className="form-actions">
            <button type="button" className="secondary-button" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {topLevel.map((p) => (
          <div key={p.id} className="admin-list">
            <Row p={p} />
            {childrenOf(p.id).map((c) => <Row key={c.id} p={c} child />)}
          </div>
        ))}
      </div>
    </div>
  );
}

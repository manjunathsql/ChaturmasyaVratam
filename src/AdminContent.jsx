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
import { STARTER_SCHEDULE } from "./starterData";
import { COL, LangInputs, byOrder, emptyLang, useCollection, withLang } from "./AdminShared";

// A small generic manager: list + add/edit form + hide/delete, for simple content collections.
function ContentManager({ col, heading, blank, toForm, toPayload, Fields, rowTitle, rowSub, seedItems, hint }) {
  const { items, error } = useCollection(col);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(blank());
  const [saving, setSaving] = useState(false);
  const sorted = [...items].sort(byOrder);

  const startAdd = () => {
    setEditingId("");
    setForm(blank());
    setOpen(true);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm(toForm(item));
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
      const payload = { ...toPayload(form), updatedAt: serverTimestamp() };
      if (editingId) {
        await setDoc(doc(db, col, editingId), payload, { merge: true });
      } else {
        await addDoc(collection(db, col), { ...payload, createdAt: serverTimestamp() });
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

  const toggle = async (item) => {
    try {
      await updateDoc(doc(db, col, item.id), {
        status: item.status === "Published" ? "Draft" : "Published",
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      window.alert(`Could not update: ${error.code || error.message}`);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${rowTitle(item)}"?`)) return;
    try {
      await deleteDoc(doc(db, col, item.id));
    } catch (error) {
      window.alert(`Could not delete: ${error.code || error.message}`);
    }
  };

  const seed = async () => {
    if (!window.confirm("Load the starter items into the database? You can edit them afterwards.")) return;
    try {
      const batch = writeBatch(db);
      seedItems.forEach(({ id, ...data }) => batch.set(doc(db, col, id), { ...data, createdAt: serverTimestamp() }));
      await batch.commit();
    } catch (error) {
      window.alert(`Could not load starter items: ${error.code || error.message}`);
    }
  };

  return (
    <div>
      {error && <p className="admin-error">{error}</p>}
      <div className="admin-toolbar">
        <h2>{heading}</h2>
        {seedItems && items.length === 0 && (
          <button className="secondary-button" onClick={seed}>Load starter items</button>
        )}
        <button className="primary-button" onClick={startAdd}>＋ Add</button>
      </div>
      {hint && <p className="admin-msg">{hint}</p>}

      {open && (
        <form className="admin-form" onSubmit={save}>
          <h3>{editingId ? "Edit" : "Add"}</h3>
          <Fields form={form} setForm={setForm} />
          <div className="form-actions">
            <button type="button" className="secondary-button" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {sorted.length === 0 && <p className="admin-empty">Nothing added yet.</p>}
        {sorted.map((item) => (
          <div className="admin-row" key={item.id}>
            {item.icon && <span className="admin-row-icon">{item.icon}</span>}
            <div className="admin-row-main">
              <strong>{rowTitle(item)}</strong>
              <small>{rowSub(item)}</small>
            </div>
            <span className={item.status === "Published" ? "admin-badge" : "admin-badge draft"}>{item.status}</span>
            <div className="admin-row-actions">
              <button className="admin-mini" onClick={() => startEdit(item)}>Edit</button>
              <button className="admin-mini" onClick={() => toggle(item)}>{item.status === "Published" ? "Hide" : "Publish"}</button>
              <button className="admin-mini danger" onClick={() => remove(item)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Dhana items ---------- */

const blankDhana = () => ({
  icon: "🙏",
  order: 50,
  status: "Published",
  title: emptyLang(),
  description: emptyLang(),
  amountsText: "",
  allowCustom: true,
});

const dhanaToForm = (d) => {
  const { id, createdAt, updatedAt, amounts, ...rest } = d;
  return {
    ...blankDhana(),
    ...rest,
    title: withLang(d.title),
    description: withLang(d.description),
    amountsText: (amounts || []).join(", "),
  };
};

const dhanaToPayload = (f) => {
  const { amountsText, ...rest } = f;
  return {
    ...rest,
    order: Number(f.order) || 50,
    amounts: amountsText.split(/[,\s]+/).map(Number).filter((n) => n > 0),
  };
};

function DhanaFields({ form, setForm }) {
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  return (
    <>
      <div className="admin-grid2">
        <label>Icon (emoji)<input value={form.icon} maxLength={4} onChange={(e) => set("icon", e.target.value)} /></label>
        <label>Display order<input type="number" value={form.order} onChange={(e) => set("order", e.target.value)} /></label>
        <label>
          Status
          <select value={form.status} onChange={(e) => set("status", e.target.value)}>
            <option value="Published">Published (visible to everyone)</option>
            <option value="Draft">Draft (hidden)</option>
          </select>
        </label>
        <label>
          Suggested amounts (₹), separated by commas
          <input value={form.amountsText} placeholder="1000, 10000" onChange={(e) => set("amountsText", e.target.value)} />
        </label>
      </div>
      <div className="check-row">
        <label>
          <input type="checkbox" checked={form.allowCustom} onChange={(e) => set("allowCustom", e.target.checked)} />
          Let devotees enter their own amount
        </label>
      </div>
      <LangInputs label="Title" value={form.title} onChange={(v) => set("title", v)} />
      <LangInputs label="Description" value={form.description} onChange={(v) => set("description", v)} multiline />
    </>
  );
}

export function DhanaManager() {
  return (
    <ContentManager
      col={COL.dhana}
      heading="Dhana (donation items)"
      hint="Example: add 'Banana Leaf Donation' with amounts 1000, 10000. Devotees choose an item and an amount, and the pledge appears under Registrations as type Dhana."
      blank={blankDhana}
      toForm={dhanaToForm}
      toPayload={dhanaToPayload}
      Fields={DhanaFields}
      rowTitle={(d) => pick(d.title, "en")}
      rowSub={(d) =>
        `Order ${d.order ?? "—"} · ${(d.amounts || []).map((n) => `₹${Number(n).toLocaleString("en-IN")}`).join(", ") || "any amount"}`
      }
    />
  );
}

/* ---------- Daily schedule ---------- */

const blankSchedule = () => ({
  order: 50,
  status: "Published",
  time: emptyLang(),
  title: emptyLang(),
  note: emptyLang(),
});

const scheduleToForm = (s) => {
  const { id, createdAt, updatedAt, ...rest } = s;
  return { ...blankSchedule(), ...rest, time: withLang(s.time), title: withLang(s.title), note: withLang(s.note) };
};

const scheduleToPayload = (f) => ({ ...f, order: Number(f.order) || 50 });

function ScheduleFields({ form, setForm }) {
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  return (
    <>
      <div className="admin-grid2">
        <label>Display order<input type="number" value={form.order} onChange={(e) => set("order", e.target.value)} /></label>
        <label>
          Status
          <select value={form.status} onChange={(e) => set("status", e.target.value)}>
            <option value="Published">Published (visible to everyone)</option>
            <option value="Draft">Draft (hidden)</option>
          </select>
        </label>
      </div>
      <LangInputs label="Time (e.g. Morning, 6:00 AM)" value={form.time} onChange={(v) => set("time", v)} />
      <LangInputs label="Title" value={form.title} onChange={(v) => set("title", v)} />
      <LangInputs label="Note" value={form.note} onChange={(v) => set("note", v)} />
    </>
  );
}

export function ScheduleManager() {
  return (
    <ContentManager
      col={COL.schedule}
      heading="Daily schedule"
      blank={blankSchedule}
      toForm={scheduleToForm}
      toPayload={scheduleToPayload}
      Fields={ScheduleFields}
      rowTitle={(s) => `${pick(s.time, "en")} — ${pick(s.title, "en")}`}
      rowSub={(s) => `Order ${s.order ?? "—"} · ${pick(s.note, "en")}`}
      seedItems={STARTER_SCHEDULE}
    />
  );
}

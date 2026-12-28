import { useMemo, useState } from "react";
import { deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { COL, useCollection } from "./AdminShared";

const formatTime = (value) => {
  try {
    return value?.toDate ? value.toDate().toLocaleString("en-IN") : "—";
  } catch {
    return "—";
  }
};

const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const typeOf = (i) =>
  i._col === COL.volunteers ? "Volunteer" : i.type === "dhana" ? "Dhana" : "Seva";

// Start and end dates shown in their own columns.
const startOf = (i) => (i._col === COL.volunteers ? i.sevaDate : i.preferredDate);
const endOf = (i) => (i._col === COL.volunteers ? i.sevaEndDate : "");

const detailsOf = (i) => {
  if (i._col === COL.volunteers) {
    return [
      i.participation === "Group" ? `Group: ${i.groupName} (${i.groupSize})` : "Individual",
      i.age ? `Age ${i.age}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }
  if (i.type === "dhana") {
    return [i.programTitle, i.amount ? `₹${Number(i.amount).toLocaleString("en-IN")}` : ""]
      .filter(Boolean)
      .join(" · ");
  }
  return [
    i.programPath || i.programTitle,
    i.participants ? `${i.participants} participant(s)` : "",
    i.gotra ? `Gotra: ${i.gotra}` : "",
    i.notes,
  ]
    .filter(Boolean)
    .join(" · ");
};

export default function AdminRegistrations({ user }) {
  const vol = useCollection(COL.volunteers);
  const reg = useCollection(COL.registrations);
  const [filter, setFilter] = useState("Pending");
  const [typeFilter, setTypeFilter] = useState("All");
  const [busyId, setBusyId] = useState("");
  const error = vol.error || reg.error;

  const items = useMemo(
    () =>
      [
        ...vol.items.map((i) => ({ ...i, _col: COL.volunteers })),
        ...reg.items.map((i) => ({ ...i, _col: COL.registrations })),
      ].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)),
    [vol.items, reg.items]
  );

  const byType = items.filter((i) => typeFilter === "All" || typeOf(i) === typeFilter);

  const counts = useMemo(() => {
    const c = { Pending: 0, Approved: 0, Rejected: 0 };
    byType.forEach((i) => {
      const s = i.status || "Pending";
      c[s] = (c[s] || 0) + 1;
    });
    return c;
  }, [byType]);

  const visible = byType.filter((i) => (i.status || "Pending") === filter);

  const changeStatus = async (item, status) => {
    setBusyId(item.id);
    try {
      await updateDoc(doc(db, item._col, item.id), {
        status,
        reviewedAt: serverTimestamp(),
        reviewedBy: user?.email || "",
      });
    } catch (error) {
      console.error("Status update failed:", error);
      window.alert(`Could not update: ${error.code || error.message}`);
    } finally {
      setBusyId("");
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete the record for ${item.name}? This cannot be undone.`)) return;
    try {
      await deleteDoc(doc(db, item._col, item.id));
    } catch (error) {
      console.error("Delete failed:", error);
      window.alert(`Could not delete: ${error.code || error.message}`);
    }
  };

  const exportCsv = () => {
    const header = [
      "Type", "Name", "Mobile", "City", "Start Date", "End Date",
      "Details", "Status", "Submitted",
    ];
    const lines = visible.map((i) =>
      [
        typeOf(i), i.name, i.mobile, i.city, startOf(i), endOf(i),
        detailsOf(i), i.status, formatTime(i.createdAt),
      ]
        .map(csvCell)
        .join(",")
    );
    const blob = new Blob([[header.map(csvCell).join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `registrations-${filter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {error && <p className="admin-error">{error}</p>}

      <div className="admin-tabs">
        {["Pending", "Approved", "Rejected"].map((s) => (
          <button key={s} className={filter === s ? "admin-tab active" : "admin-tab"} onClick={() => setFilter(s)}>
            {s} ({counts[s] || 0})
          </button>
        ))}
        <select
          className="admin-mini"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by type"
        >
          <option value="All">All types</option>
          <option value="Seva">Sevas</option>
          <option value="Volunteer">Volunteers</option>
          <option value="Dhana">Dhana</option>
        </select>
        <button className="secondary-button admin-export" onClick={exportCsv} disabled={!visible.length}>
          Export CSV
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="admin-empty">No {filter.toLowerCase()} registrations.</p>
      ) : (
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Type</th><th>Name</th><th>Mobile</th><th>City</th>
                <th>Start Date</th><th>End Date</th>
                <th>Details</th><th>Submitted</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((i) => (
                <tr key={`${i._col}-${i.id}`}>
                  <td>{typeOf(i)}</td>
                  <td>{i.name}</td>
                  <td>{i.mobile}</td>
                  <td>{i.city}</td>
                  <td>{startOf(i) || "—"}</td>
                  <td>{endOf(i) || "—"}</td>
                  <td className="wrap">{detailsOf(i) || "—"}</td>
                  <td>{formatTime(i.createdAt)}</td>
                  <td className="admin-actions">
                    {filter !== "Approved" && (
                      <button className="admin-approve" disabled={busyId === i.id} onClick={() => changeStatus(i, "Approved")}>Approve</button>
                    )}
                    {filter !== "Rejected" && (
                      <button className="admin-reject" disabled={busyId === i.id} onClick={() => changeStatus(i, "Rejected")}>Reject</button>
                    )}
                    <button className="admin-mini danger" onClick={() => remove(i)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "./firebase";
import AdminRegistrations from "./AdminRegistrations";
import AdminPrograms from "./AdminPrograms";
import { DhanaManager, ScheduleManager } from "./AdminContent";
import "./admin.css";

const TABS = [
  ["registrations", "Registrations"],
  ["programs", "Programmes & Sevas"],
  ["dhana", "Dhana"],
  ["schedule", "Schedule"],
];

export default function AdminPage({ onBack }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState("registrations");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword("");
    } catch (error) {
      console.error("Login failed:", error);
      setLoginError("Login failed. Please check the email and password.");
    }
  };

  if (!authReady) {
    return <section className="admin-wrap"><p>Loading…</p></section>;
  }

  if (!user) {
    return (
      <section className="admin-wrap">
        <form className="admin-login" onSubmit={handleLogin}>
          <span className="eyebrow">Organizers Only</span>
          <h1>Admin Login</h1>
          <label>Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
          </label>
          <label>Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </label>
          {loginError && <p className="admin-error">{loginError}</p>}
          <div className="form-actions">
            <button type="button" className="secondary-button" onClick={onBack}>Back to Website</button>
            <button type="submit" className="primary-button">Sign In</button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="admin-wrap">
      <div className="admin-top">
        <div>
          <span className="eyebrow">Admin Console</span>
          <h1>Tirumala Chaturmasya 2027</h1>
          <small>Signed in as {user.email}</small>
        </div>
        <div className="admin-top-actions">
          <button className="secondary-button" onClick={onBack}>Website</button>
          <button className="secondary-button" onClick={() => signOut(auth)}>Sign Out</button>
        </div>
      </div>

      <div className="admin-nav">
        {TABS.map(([key, label]) => (
          <button key={key} className={tab === key ? "active" : ""} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      <div className="admin-panel">
        {tab === "registrations" && <AdminRegistrations user={user} />}
        {tab === "programs" && <AdminPrograms />}
        {tab === "dhana" && <DhanaManager />}
        {tab === "schedule" && <ScheduleManager />}
      </div>
    </section>
  );
}

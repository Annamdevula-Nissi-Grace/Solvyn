import { NavLink } from "react-router-dom";
import { DSA } from "../../data/dsa.js";
import { getStudentConfig } from "../../utils/classifier.js";
import { db } from "../../utils/storage.js";
import { T } from "../../utils/theme.js";

const NAV = [
  { to: "/", icon: "⬡", label: "Today", end: true },
  { to: "/dashboard", icon: "◉", label: "Dashboard" },
  { to: "/dsa", icon: "⚡", label: "DSA Paths" },
  { to: "/quizzes", icon: "🎯", label: "Quizzes" },
  { to: "/news", icon: "🌐", label: "Company News", badge: "LIVE" },
  { to: "/settings", icon: "⚙", label: "Settings" },
];

export default function Sidebar({ profile, user, collapsed, mobileOpen, onToggle, onClose, onSignOut }) {
  const cfg = getStudentConfig(profile || {});
  const completed = db.get("dsa_done", {});
  const totalXP = Object.entries(completed).reduce((acc, [k]) => {
    const [t, id] = k.split("_");
    const topic = DSA[t];
    if (!topic) return acc;
    const problem = topic.problems.find((p) => String(p.id) === id);
    return acc + (problem?.xp || 0);
  }, 0);
  const daysLeft = Math.ceil((new Date("2026-12-31") - new Date()) / 86400000);

  return (
    <aside className={["sidebar", collapsed ? "collapsed" : "", mobileOpen ? "open" : ""].filter(Boolean).join(" ")}>
      <div className="sidebar-header">
        <div className="sidebar-logo">⬡</div>
        <div className="sidebar-copy">
          <div className="sidebar-title">Solvyn</div>
          <div className="sidebar-meta" style={{ color: cfg.color }}>
            <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: T.a3, marginRight: 5 }} />
            {(profile?.name || user?.email || "Student").split(" ")[0]}
          </div>
          <div className="sidebar-track">{cfg.emoji} {cfg.label}</div>
        </div>
        <button className="sidebar-toggle" type="button" onClick={onToggle} aria-label="Toggle sidebar">
          {collapsed ? "›" : "‹"}
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            title={item.label}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {item.badge && <span className="nav-badge">{item.badge}</span>}
            {item.to === "/dsa" && totalXP > 0 && <span className="nav-badge" style={{ color: T.a4, background: "transparent", border: 0 }}>{totalXP}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-copy" style={{ fontSize: 9, color: T.text3, fontFamily: "'Space Mono',monospace", textTransform: "uppercase", marginBottom: 4 }}>Days to goal</div>
        <div className="sidebar-footer-copy" style={{ fontFamily: "'Space Mono',monospace", fontSize: 24, fontWeight: 700, color: T.a4 }}>{daysLeft}</div>
        <div className="goal-bar">
          <div style={{ width: `${Math.max(3, 100 - (daysLeft / 235) * 100)}%`, height: "100%", background: `linear-gradient(90deg,${T.a3},${T.a4})`, borderRadius: 2 }} />
        </div>
        <button type="button" className="sign-out" onClick={onSignOut}>Sign out</button>
      </div>
    </aside>
  );
}

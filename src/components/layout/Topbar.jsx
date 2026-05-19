export default function Topbar({ onMenuClick, profile }) {
  return (
    <div className="topbar">
      <button type="button" onClick={onMenuClick} aria-label="Open navigation">☰</button>
      <strong>Solvyn</strong>
      <span style={{ fontSize: 12, color: "#7070a0" }}>{(profile?.name || "Student").split(" ")[0]}</span>
    </div>
  );
}

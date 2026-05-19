import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Tag from "../components/ui/Tag.jsx";
import { getStudentConfig } from "../utils/classifier.js";
import { T } from "../utils/theme.js";

export default function Settings({ profile, user, onSignOut, onReonboard }) {
  const cfg = getStudentConfig(profile || {});
  const rows = [
    ["Name", profile?.name || user?.name || "Student"],
    ["Email", user?.email || profile?.email || "-"],
    ["Track", cfg.label],
    ["Target Role", profile?.targetRole || "Not set"],
    ["Target LPA", profile?.targetLPA || "Not set"],
    ["Daily Hours", profile?.hours ? `${profile.hours} hrs` : "Not set"],
  ];

  return (
    <div style={{ animation: "fi .2s ease" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: T.text }}>Settings</div>
        <div style={{ fontSize: 13, color: T.text2, marginTop: 4 }}>Profile controls and account actions</div>
      </div>
      <Card ch={(
        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div style={{ fontSize: 34 }}>{cfg.emoji}</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: T.text }}>{cfg.label}</div>
              <div style={{ fontSize: 13, color: T.text2 }}>{cfg.message}</div>
            </div>
            <Tag ch={cfg.type} color="blue" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10 }}>
            {rows.map(([label, value]) => (
              <div key={label} style={{ background: T.bg3, border: `1px solid ${T.border}`, borderRadius: 12, padding: "12px 14px" }}>
                <div style={{ fontSize: 11, color: T.text3, fontFamily: "'Space Mono',monospace", textTransform: "uppercase" }}>{label}</div>
                <div style={{ fontSize: 14, color: T.text, marginTop: 4 }}>{value}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button ch="Redo Onboarding" v="primary" onClick={onReonboard} />
            <Button ch="Sign out" v="red" onClick={onSignOut} />
          </div>
        </div>
      )} />
    </div>
  );
}

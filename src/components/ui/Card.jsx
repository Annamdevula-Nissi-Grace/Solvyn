import { T } from "../../utils/theme.js";
export default function Card({ ch, children, style, accent, glow }) {
  return <div style={{ background: T.bg2, border: `1px solid ${accent ? accent+"30" : T.border}`, borderRadius: 16, padding: "20px 22px", borderLeft: accent ? `3px solid ${accent}` : undefined, boxShadow: glow ? `0 0 30px ${accent||T.accent}18` : undefined, ...style }}>{children ?? ch}</div>;
}

import { T } from "../../utils/theme.js";
export default function Tag({ ch, children, color }) {
  const m = { green:[T.a3,"rgba(16,185,129,.1)"], blue:[T.accent,"rgba(99,102,241,.1)"], amber:[T.a4,"rgba(245,158,11,.1)"], purple:[T.a2,"rgba(139,92,246,.1)"], red:["#ef4444","rgba(239,68,68,.1)"], cyan:["#06b6d4","rgba(6,182,212,.1)"] };
  const [c,bg] = m[color]||[T.text2,T.bg3];
  return <span style={{ display:"inline-block",fontSize:11,padding:"2px 9px",borderRadius:99,background:bg,color:c,fontFamily:"'Space Mono',monospace",fontWeight:500 }}>{children ?? ch}</span>;
}

import { T } from "../../utils/theme.js";
export default function Button({ ch, children, onClick, v = "ghost", size = "md", disabled, full, style, type = "button" }) {
  const vs = { ghost:{bg:T.bg3,c:T.text2,b:T.border2}, primary:{bg:T.accent,c:"#fff",b:T.accent}, green:{bg:T.a3,c:"#000",b:T.a3}, amber:{bg:T.a4,c:"#000",b:T.a4}, outline:{bg:"transparent",c:T.accent,b:T.accent}, red:{bg:"#ef4444",c:"#fff",b:"#ef4444"} };
  const s = vs[v] || vs.ghost;
  return <button type={type} onClick={onClick} disabled={disabled} style={{ display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6, padding:size==="sm"?"5px 11px":size==="lg"?"14px 28px":"9px 18px", fontSize:size==="sm"?12:size==="lg"?15:13, borderRadius:10, border:`1px solid ${s.b}`, background:s.bg, color:s.c, cursor:disabled?"not-allowed":"pointer", opacity:disabled?.5:1, fontFamily:"inherit", fontWeight:500, width:full?"100%":undefined, transition:"all .15s", ...style }}>{children ?? ch}</button>;
}

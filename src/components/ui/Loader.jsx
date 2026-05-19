import { T } from "../../utils/theme.js";
export function Loader() { return <span style={{ display:"inline-flex",gap:4,alignItems:"center" }}>{[0,1,2].map(i=><span key={i} style={{ width:7,height:7,borderRadius:"50%",background:T.accent,display:"inline-block",animation:`dot 1.2s ${i*.2}s infinite` }}/>)}</span>; }
export function SectionHeader({ ch, children, style }) { return <div style={{ fontSize:10,color:T.text3,textTransform:"uppercase",letterSpacing:".1em",fontFamily:"'Space Mono',monospace",marginBottom:10,...style }}>{children ?? ch}</div>; }
export default Loader;

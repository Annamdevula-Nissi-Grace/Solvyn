import { useState } from "react";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db as firebaseDb } from "../../firebase";
import { T, inputStyle as inp } from "../../utils/theme.js";
import { db } from "../../utils/storage.js";
import { classifyStudent } from "../../utils/classifier.js";
import { ONBOARDING_STEPS as OB } from "../../data/onboarding.js";
import Button from "../ui/Button.jsx";
import { Loader as Dots } from "../ui/Loader.jsx";

export default function Onboarding({ user, onDone }) {
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState({});
  const [textVal, setTextVal] = useState("");
  const [scaleVal, setScaleVal] = useState(null);
  const [saving, setSaving] = useState(false);

  const cur = OB[step];
  const curAns = ans[cur.id] ?? (cur.type==="multi"?[]:cur.type==="scale"?null:"");

  const pick = (v) => {
    if (cur.type === "multi") {
      const arr = curAns.includes(v) ? curAns.filter(x=>x!==v) : [...curAns, v];
      setAns(a=>({...a,[cur.id]:arr}));
    } else if (cur.type === "scale") {
      setScaleVal(v); setAns(a=>({...a,[cur.id]:v}));
    } else if (cur.type === "choice") {
      const val = typeof v === "object" ? v.v : v;
      setAns(a=>({...a,[cur.id]:val}));
    } else if (cur.type === "multiGroup") {
      const flat = curAns || [];
      const next = flat.includes(v) ? flat.filter(x=>x!==v) : [...flat, v];
      setAns(a=>({...a,[cur.id]:next}));
    }
  };

  const canNext = () => {
    if (cur.type === "text") return textVal.trim().length > 0;
    if (cur.type === "multi") return curAns.length > 0;
    if (cur.type === "scale") return curAns !== null;
    if (cur.type === "multiGroup") return (curAns||[]).length > 0;
    return curAns !== "";
  };

  const next = async () => {
    const finalAns = { ...ans, [cur.id]: cur.type==="text" ? textVal : curAns };
    if (step < OB.length - 1) { setAns(finalAns); setTextVal(""); setScaleVal(null); setStep(s=>s+1); return; }
    setSaving(true);
    const type = classifyStudent(finalAns);
    const profile = { ...finalAns, studentType: type, email: user.email, onboarded: true, startDate: new Date().toISOString().split("T")[0] };
    if (user?.uid) {
      await setDoc(
        doc(firebaseDb, "users", user.uid),
        {
          onboarded: true,
          profile,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
    db.set(`profile_${user.email}`, profile);
    const users = db.get("users",{}); if(users[user.email]){users[user.email].onboarded=true;db.set("users",users);}
    db.set("cu",{...user,onboarded:true});
    await new Promise(r=>setTimeout(r,400));
    onDone(profile);
  };

  const pct = Math.round(((step+1)/OB.length)*100);
  const opts = cur.type==="choice"?cur.opts:[];
  const isSelected = (v) => {
    const val = typeof v==="object"?v.v:v;
    return curAns === val;
  };

  return (
    <div style={{ minHeight:"100vh",background:T.bg,display:"flex",flexDirection:"column",fontFamily:"'Outfit',sans-serif" }}>
            <div style={{ position:"fixed",top:0,left:0,right:0,height:3,background:T.bg3,zIndex:100 }}>
        <div style={{ width:`${pct}%`,height:"100%",background:T.grad,transition:"width .4s" }}/>
      </div>

      <div style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"40px 20px" }}>
        <div style={{ width:"100%",maxWidth:620,animation:"slide .25s ease" }} key={step}>
          <div style={{ display:"flex",justifyContent:"space-between",fontSize:12,color:T.text3,marginBottom:20,fontFamily:"'Space Mono',monospace" }}>
            <span>{step+1} / {OB.length}</span><span>{pct}% complete</span>
          </div>

          <div style={{ fontSize:24,fontWeight:700,color:T.text,marginBottom:6 }}>{cur.q}</div>
          {cur.sub && <div style={{ fontSize:14,color:T.text2,marginBottom:24,lineHeight:1.6 }}>{cur.sub}</div>}
          {!cur.sub && <div style={{ marginBottom:20 }}/>}

          {/* TEXT */}
          {cur.type==="text" && <input value={textVal} onChange={e=>setTextVal(e.target.value)} placeholder={cur.ph} onKeyDown={e=>e.key==="Enter"&&canNext()&&next()} style={{ ...inp,fontSize:16,padding:"14px 16px",borderRadius:12 }}/>}

          {/* CHOICE */}
          {cur.type==="choice" && (
            <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
              {opts.map((opt,i)=>{
                const label = typeof opt==="object"?opt.l:opt;
                const val = typeof opt==="object"?opt.v:opt;
                const sel = curAns===val;
                return <div key={i} onClick={()=>pick(opt)} style={{ padding:"13px 18px",borderRadius:12,cursor:"pointer",border:`1px solid ${sel?T.accent:T.border2}`,background:sel?"rgba(99,102,241,.1)":T.bg3,color:sel?T.accent:T.text2,transition:"all .15s",fontWeight:sel?500:400,fontSize:14 }}>{label}</div>;
              })}
            </div>
          )}

          {/* SCALE */}
          {cur.type==="scale" && (
            <div>
              <div style={{ display:"flex",gap:8,flexWrap:"wrap",marginBottom:12 }}>
                {cur.labels.map((label,i)=>{
                  const sel = curAns===i+1;
                  return <div key={i} onClick={()=>pick(i+1)} style={{ flex:"1 1 auto",minWidth:140,padding:"12px 14px",borderRadius:12,cursor:"pointer",border:`1px solid ${sel?T.accent:T.border2}`,background:sel?"rgba(99,102,241,.1)":T.bg3,color:sel?T.accent:T.text2,transition:"all .15s",fontSize:13,textAlign:"center" }}>
                    <span style={{ display:"block",fontFamily:"'Space Mono',monospace",fontSize:18,fontWeight:700,color:sel?T.accent:T.text3,marginBottom:4 }}>{i+1}</span>
                    {label}
                  </div>;
                })}
              </div>
            </div>
          )}

          {/* MULTI */}
          {cur.type==="multi" && (
            <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>
              {cur.opts.map((opt,i)=>{
                const sel = (curAns||[]).includes(opt);
                return <div key={i} onClick={()=>pick(opt)} style={{ padding:"9px 16px",borderRadius:99,cursor:"pointer",fontSize:13,border:`1px solid ${sel?T.accent:T.border2}`,background:sel?"rgba(99,102,241,.1)":T.bg3,color:sel?T.accent:T.text2,transition:"all .15s",fontWeight:sel?500:400 }}>{opt}</div>;
              })}
            </div>
          )}

          {/* MULTI GROUP (companies) */}
          {cur.type==="multiGroup" && (
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              {Object.entries(cur.groups).map(([cat,cos])=>(
                <div key={cat}>
                  <div style={{ fontSize:11,color:T.text3,fontFamily:"'Space Mono',monospace",textTransform:"uppercase",letterSpacing:".08em",marginBottom:8 }}>{cat}</div>
                  <div style={{ display:"flex",flexWrap:"wrap",gap:7 }}>
                    {cos.map(c=>{
                      const sel=(curAns||[]).includes(c);
                      return <div key={c} onClick={()=>pick(c)} style={{ padding:"7px 13px",borderRadius:99,cursor:"pointer",fontSize:13,border:`1px solid ${sel?T.accent:T.border2}`,background:sel?"rgba(99,102,241,.1)":T.bg3,color:sel?T.accent:T.text2,transition:"all .15s",fontWeight:sel?500:400 }}>{c}</div>;
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display:"flex",justifyContent:"space-between",marginTop:28,gap:10 }}>
            {step>0?<Button ch="← Back" onClick={()=>{setStep(s=>s-1);setScaleVal(null);}}/>:<div/>}
            <Button ch={saving?<Dots/>:step===OB.length-1?"Build My Workspace →":"Next →"} v="primary" onClick={next} disabled={!canNext()||saving}/>
          </div>
        </div>
      </div>
    </div>
  );
}

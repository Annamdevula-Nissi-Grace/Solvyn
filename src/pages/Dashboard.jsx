import { useState } from "react";
import { T, inputStyle as inp } from "../utils/theme.js";
import { db } from "../utils/storage.js";
import { DSA } from "../data/dsa.js";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import { SectionHeader as SH } from "../components/ui/Loader.jsx";

export default function Dashboard({ profile }) {
  const [what, setWhat] = useState(""); const [time, setTime] = useState(""); const [energy, setEnergy] = useState("");
  const [logs, setLogs] = useState(()=>db.get("logs",[]));
  const [saved, setSaved] = useState(false);
  const completed = db.get("dsa_done",{});
  const totalXP = Object.entries(completed).reduce((acc,[k])=>{ const [t,id]=k.split("_"); const tp=DSA[t]; if(!tp)return acc; const lv=tp.problems.find(p=>String(p.id)===id); return acc+(lv?.xp||0); },0);
  const streak = db.get("streak",0);
  const daysLeft = Math.ceil((new Date("2026-12-31")-new Date())/86400000);

  const logIt = () => {
    if(!what.trim())return;
    const today=new Date().toDateString();
    const last=db.get("lastLog","");
    let s=streak;
    if(last!==today){s=streak+1;db.set("lastLog",today);db.set("streak",s);}
    const newLogs=[{date:new Date().toLocaleDateString("en-IN"),what,time:parseInt(time)||0,energy},...logs].slice(0,30);
    setLogs(newLogs);db.set("logs",newLogs);
    setWhat("");setTime("");setEnergy("");setSaved(true);setTimeout(()=>setSaved(false),2000);
  };

  return (
    <div style={{animation:"fi .2s ease"}}>
      <div style={{marginBottom:20}}><div style={{fontSize:22,fontWeight:700,color:T.text}}>Progress Tracker</div></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:20}}>
        {[{v:streak+"🔥",l:"Streak",c:T.a4},{v:Object.keys(completed).length,l:"Problems done",c:T.a3},{v:totalXP+" XP",l:"XP earned",c:T.accent},{v:daysLeft,l:"Days left",c:T.text2}].map((s,i)=>(
          <div key={i} style={{background:T.bg3,border:`1px solid ${T.border}`,borderRadius:12,padding:"14px 16px"}}>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:18,fontWeight:700,color:s.c}}>{s.v}</div>
            <div style={{fontSize:11,color:T.text2,marginTop:3}}>{s.l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <Card ch={<>
          <SH ch="Log Today's Work"/>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            <textarea value={what} onChange={e=>setWhat(e.target.value)} placeholder="What did you study? Problems solved? Concepts learned?" rows={4} style={{...inp,resize:"vertical",lineHeight:1.6}}/>
            <div style={{display:"flex",gap:8}}>
              <input value={time} onChange={e=>setTime(e.target.value)} placeholder="Minutes studied" style={{...inp,flex:1}}/>
              <input value={energy} onChange={e=>setEnergy(e.target.value)} placeholder="Energy 1–5" style={{...inp,flex:1}}/>
            </div>
            <Button ch={saved?"✓ Logged!":"Log Progress"} v={saved?"green":"primary"} full onClick={logIt}/>
          </div>
        </>}/>
        <Card ch={<>
          <SH ch="Recent Logs"/>
          {logs.length===0?<div style={{fontSize:13,color:T.text3,textAlign:"center",padding:"20px 0"}}>No logs yet — start today!</div>
            :logs.slice(0,7).map((l,i)=>(
              <div key={i} style={{padding:"8px 0",borderBottom:i<Math.min(6,logs.length-1)?`1px solid ${T.border}`:"none"}}>
                <div style={{fontSize:11,color:T.text3}}>{l.date} · {l.time} min · Energy {l.energy}/5</div>
                <div style={{fontSize:13,color:T.text2,marginTop:2}}>{l.what.substring(0,80)}{l.what.length>80?"...":""}</div>
              </div>
            ))}
        </>}/>
      </div>
    </div>
  );
}

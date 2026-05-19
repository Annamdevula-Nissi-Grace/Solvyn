import { useEffect, useRef, useState } from "react";
import { T } from "../../utils/theme.js";
import { db } from "../../utils/storage.js";
import { generateAI } from "../../utils/ai.js";
import { getStudentConfig } from "../../utils/classifier.js";
import Card from "../ui/Card.jsx";
import Button from "../ui/Button.jsx";
import Tag from "../ui/Tag.jsx";
import { Loader as Dots, SectionHeader as SH } from "../ui/Loader.jsx";

export default function TodayPage({ profile }) {
  const cfg = getStudentConfig(profile);
  const [plan, setPlan] = useState(""); const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().split("T")[0];
  const [checks, setChecks] = useState(()=>db.get("ch_"+today,{}));

  const start = profile.startDate || today;
  const dayNum = Math.max(1,Math.floor((Date.now()-new Date(start).getTime())/86400000)+1);
  const daysLeft = Math.ceil((new Date("2026-12-31")-new Date())/86400000);
  const hour = new Date().getHours();
  const greeting = hour<12?"Good morning":hour<17?"Good afternoon":"Good evening";
  const name = (profile.name||"Student").split(" ")[0];

  const genPlan = async () => {
    setLoading(true); setPlan("");
    try {
      const sys = `You are a strict career coach. Student type: ${cfg.type}. Target: ${(profile.companies||[]).join(",")}. Role: ${profile.targetRole||"SDE"}. Level: ${profile.codingLevel||2}/6. Available: ${profile.hours||1.5} hrs/day. Months left: ${profile.monthsLeft||9}. Weakest: ${profile.weakest||"DSA"}. Give SPECIFIC daily plan â€” exact topic names, problem names, time blocks. No vague advice.`;
      setPlan(await generateAI(`Day ${dayNum} plan (${new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}):
Format exactly:
â° MORNING: [specific task - exact topic/problem name - time]
ðŸŒž AFTERNOON: [specific task]
ðŸŒ™ EVENING: [specific task]
ðŸŽ¯ TODAY'S GOAL: [one measurable outcome]
âš ï¸ PRIORITY: [most important thing NOT to skip]
Under 200 words.`,sys));
    } catch(e){setPlan("Error: "+e.message);}
    setLoading(false);
  };

  const toggle = (i) => { const n={...checks,[i]:!checks[i]}; setChecks(n); db.set("ch_"+today,n); };
  const items = cfg.type==="SERVICE_ASPIRANT"
    ? ["30 min aptitude practice","1 easy DSA problem","10 min English/verbal","Read company news","Log progress"]
    : cfg.type==="FOUNDATION"
    ? ["Learn 1 new concept","Code for 30 min","1 easy LeetCode","Watch 1 tutorial","Log progress"]
    : ["Solve 1 DSA problem","30 min concept study","Company news check","10 min aptitude (if needed)","Log progress"];
  const done = Object.values(checks).filter(Boolean).length;

  return (
    <div style={{animation:"fi .2s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12,marginBottom:24}}>
        <div>
          <div style={{fontSize:22,fontWeight:700,color:T.text}}>{greeting}, {name}! ðŸ‘‹</div>
          <div style={{fontSize:13,color:T.text2,marginTop:4}}>{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})} Â· <span style={{color:T.a4}}>Day {dayNum}</span> Â· <span style={{color:cfg.color}}>{cfg.label}</span></div>
        </div>
        <Button ch={<>âš¡ Day {dayNum} Plan</>} v="primary" onClick={genPlan} disabled={loading}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:20}}>
        {[{v:`Day ${dayNum}`,l:"Journey",c:T.accent},{v:`${done}/${items.length}`,l:"Today done",c:T.a3},{v:(profile.companies||[]).length,l:"Companies tracked",c:T.a4},{v:daysLeft,l:"Days left",c:T.text2}].map((s,i)=>(
          <div key={i} style={{background:T.bg3,border:`1px solid ${T.border}`,borderRadius:12,padding:"14px 16px"}}>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:20,fontWeight:700,color:s.c}}>{s.v}</div>
            <div style={{fontSize:11,color:T.text2,marginTop:3}}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Urgency banner */}
      {cfg.urgency==="high"&&<div style={{padding:"12px 18px",background:"rgba(239,68,68,.08)",border:"1px solid rgba(239,68,68,.2)",borderRadius:12,marginBottom:20,fontSize:13,color:"#ef4444"}}>ðŸ”¥ <strong>Placement Critical Mode:</strong> {cfg.message}</div>}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card ch={<>
            <SH ch={`Day ${dayNum} â€” AI Generated Plan`}/>
            {!plan&&!loading&&<div style={{textAlign:"center",padding:"28px 0"}}><div style={{fontSize:30,marginBottom:8}}>ðŸ“…</div><div style={{fontSize:13,color:T.text2}}>Click the button above for your exact today's schedule</div></div>}
            {loading&&<div style={{display:"flex",gap:8,alignItems:"center",color:T.text2,fontSize:13,padding:"8px 0"}}><Dots/> Building your plan...</div>}
            {plan&&<div style={{fontSize:13,lineHeight:1.85,color:T.text,whiteSpace:"pre-wrap"}}>{plan}</div>}
          </>}/>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card ch={<>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
              <SH ch="Daily Checklist" style={{marginBottom:0}}/>
              <Tag ch={`${done}/${items.length}`} color={done===items.length?"green":"amber"}/>
            </div>
            {items.map((item,i)=>(
              <div key={i} onClick={()=>toggle(i)} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"9px 0",borderBottom:i<items.length-1?`1px solid ${T.border}`:"none",cursor:"pointer"}}>
                <div style={{width:17,height:17,borderRadius:4,border:`1px solid ${checks[i]?T.a3:T.border2}`,background:checks[i]?T.a3:"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"#000",flexShrink:0,marginTop:1}}>{checks[i]?"âœ“":""}</div>
                <span style={{fontSize:13,color:checks[i]?T.text3:T.text2,textDecoration:checks[i]?"line-through":"none"}}>{item}</span>
              </div>
            ))}
          </>}/>
          <Card accent={cfg.color} ch={<>
            <SH ch="Your Track"/>
            <div style={{fontSize:13,color:T.text,fontWeight:500,marginBottom:6}}>{cfg.emoji} {cfg.label}</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {(profile.companies||[]).slice(0,6).map(c=><Tag key={c} ch={c} color="blue"/>)}
            </div>
          </>}/>
        </div>
      </div>
    </div>
  );
}




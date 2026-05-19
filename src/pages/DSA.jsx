import { useState } from "react";
import { T, inputStyle as inp } from "../utils/theme.js";
import { db } from "../utils/storage.js";
import { generateAI } from "../utils/ai.js";
import { getStudentConfig } from "../utils/classifier.js";
import { DSA as DSA_DATA } from "../data/dsa.js";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Tag from "../components/ui/Tag.jsx";
import { Loader as Dots, SectionHeader as SH } from "../components/ui/Loader.jsx";

export default function DSA({ profile }) {
  const cfg = getStudentConfig(profile);
  const [selTopic, setSelTopic] = useState(null);
  const [completed, setCompleted] = useState(()=>db.get("dsa_done",{}));
  const [active, setActive] = useState(null);
  const [approach, setApproach] = useState("");
  const [hint, setHint] = useState(""); const [hL, setHL] = useState(false);
  const [solution, setSolution] = useState(""); const [sL, setSL] = useState(false);
  const [feedback, setFeedback] = useState(""); const [fL, setFL] = useState(false);
  const [tab, setTab] = useState("attempt");

  const maxDiff = cfg.dsaConfig.maxDiff;
  const diffAllow = { easy:["easy"], medium:["easy","medium"], hard:["easy","medium","hard"] };
  const allowed = diffAllow[maxDiff] || ["easy"];

  const markDone = (topic, id) => { const n={...completed,[`${topic}_${id}`]:true}; setCompleted(n); db.set("dsa_done",n); };

  const totalDone = Object.keys(completed).length;
  const totalXP = Object.entries(completed).reduce((acc,[k])=>{ const [t,id]=k.split("_"); const tp=DSA_DATA[t]; if(!tp)return acc; const lv=tp.problems.find(p=>String(p.id)===id); return acc+(lv?.xp||0); },0);

  const diffColor = {easy:T.a3,medium:T.a4,hard:"#ef4444"};

  if (active) {
    const prob = active;
    const done = completed[`${prob.topic}_${prob.id}`];

    const getHint = async () => {
      setHL(true); setHint("");
      try { setHint(await generateAI(`Problem: "${prob.title}" (${prob.concept}). Student approach: "${approach||"not written"}". Give a Socratic hint â€” push them to think, don't solve. 2-3 sentences max.`,`DSA coach. Company: ${(profile?.companies||["Microsoft"])[0]}.`)); }
      catch(e){setHint("Error: "+e.message);} setHL(false);
    };

    const getSol = async () => {
      setSL(true); setSolution("");
      try { setSolution(await generateAI(`Full solution for "${prob.title}": 1) Plain English approach 2) Python code with comments 3) Time O(?) Space O(?) 4) How to explain in 30 seconds in interview. Under 400 words.`,`DSA expert. Student level: ${profile?.codingLevel||2}/6.`)); }
      catch(e){setSolution("Error: "+e.message);} setSL(false);
    };

    const evalApproach = async () => {
      if(!approach.trim())return;
      setFL(true); setFeedback("");
      try { setFeedback(await generateAI(`Student explained approach to "${prob.title}": "${approach}". Score X/10. What's good. What's missing. Improved version for ${(profile?.companies||["Microsoft"])[0]} interview. Under 200 words.`,"Strict technical interviewer.")); }
      catch(e){setFeedback("Error: "+e.message);} setFL(false);
    };

    return (
      <div style={{animation:"fi .2s ease"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
          <Button ch="â† Back" onClick={()=>{setActive(null);setApproach("");setHint("");setSolution("");setFeedback("");setTab("attempt");}}/>
          <div style={{fontSize:13,color:T.text2}}>{selTopic} â€º Level {prob.id}</div>
          {done&&<Tag ch="âœ“ Completed" color="green"/>}
        </div>

        <div style={{background:T.bg2,border:`1px solid ${T.border}`,borderRadius:14,overflow:"hidden",marginBottom:16}}>
          <div style={{padding:"14px 20px",background:T.bg3,borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
            <span style={{fontFamily:"'Space Mono',monospace",fontSize:11,color:T.text3}}>LEVEL {prob.id}</span>
            <span style={{fontSize:16,fontWeight:700,color:T.text}}>{prob.title}</span>
            <span style={{fontSize:11,padding:"2px 8px",borderRadius:99,background:diffColor[prob.diff]+"20",color:diffColor[prob.diff],fontFamily:"'Space Mono',monospace"}}>{prob.diff.toUpperCase()}</span>
            <span style={{marginLeft:"auto",fontFamily:"'Space Mono',monospace",fontSize:12,color:T.a4}}>+{prob.xp} XP</span>
            <a href={prob.lc} target="_blank" rel="noreferrer" style={{fontSize:12,color:T.accent,textDecoration:"none"}}>LeetCode â†—</a>
          </div>
          <div style={{padding:"16px 20px"}}>
            <div style={{fontSize:14,color:T.text,lineHeight:1.7,marginBottom:8}}>{prob.desc}</div>
            <div style={{fontSize:12,color:T.text2}}>Key concept: <span style={{color:T.accent}}>{prob.concept}</span></div>
          </div>
        </div>

        <div style={{display:"flex",gap:4,borderBottom:`1px solid ${T.border}`,marginBottom:16}}>
          {[["attempt","Attempt"],["explain","Explain (Interview)"],["solution","Solution"]].map(([id,label])=>(
            <div key={id} onClick={()=>setTab(id)} style={{padding:"8px 14px",fontSize:13,cursor:"pointer",color:tab===id?T.accent:T.text2,borderBottom:`2px solid ${tab===id?T.accent:"transparent"}`,marginBottom:-1}}>{label}</div>
          ))}
        </div>

        {tab==="attempt"&&<Card ch={<>
          <SH ch="Write Your Approach First â€” Then Get Help"/>
          <textarea value={approach} onChange={e=>setApproach(e.target.value)} placeholder="Think out loud: What data structure? What's step 1? Time complexity? Don't worry about being perfect..." rows={5} style={{...inp,resize:"vertical",lineHeight:1.6,marginBottom:10}}/>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            <Button ch={hL?<Dots/>:"Get Hint"} onClick={getHint} disabled={hL}/>
            <Button ch="Full Solution â†’" v="primary" onClick={()=>setTab("solution")}/>
            {!done&&<Button ch={`âœ“ Mark Done (+${prob.xp} XP)`} v="green" onClick={()=>markDone(selTopic,prob.id)} style={{marginLeft:"auto"}}/>}
          </div>
          {(hint||hL)&&<div style={{marginTop:12,padding:"12px 14px",background:"rgba(99,102,241,.06)",borderLeft:`3px solid ${T.accent}`,borderRadius:"0 10px 10px 0",fontSize:13,lineHeight:1.75,color:T.text}}>{hL?<Dots/>:hint}</div>}
        </>}/>}

        {tab==="explain"&&<Card ch={<>
          <SH ch="Explain Like You're in an Interview"/>
          <div style={{padding:"10px 14px",background:"rgba(245,158,11,.06)",borderLeft:`3px solid ${T.a4}`,borderRadius:"0 10px 10px 0",marginBottom:14,fontSize:13,color:T.text2,lineHeight:1.7}}>
            <strong style={{color:T.a4}}>Format:</strong> "The problem asks me to... My approach is... I'll use [data structure] because... Time complexity is..."
          </div>
          <textarea value={approach} onChange={e=>setApproach(e.target.value)} placeholder="Explain your solution step by step as if talking to a real interviewer..." rows={5} style={{...inp,resize:"vertical",marginBottom:10}}/>
          <Button ch={fL?<Dots/>:"Evaluate My Explanation â†’"} v="amber" onClick={evalApproach} disabled={fL}/>
          {(feedback||fL)&&<div style={{marginTop:12,padding:"12px 14px",background:T.bg3,borderRadius:10,fontSize:13,lineHeight:1.75,color:T.text,whiteSpace:"pre-wrap"}}>{fL?<Dots/>:feedback}</div>}
        </>}/>}

        {tab==="solution"&&<Card ch={<>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
            <SH ch="Full Solution" style={{marginBottom:0}}/>
            <Button ch={sL?<Dots/>:"Load Solution"} size="sm" onClick={getSol} disabled={sL}/>
          </div>
          {!solution&&!sL&&<div style={{textAlign:"center",padding:"24px 0",color:T.text3,fontSize:13}}>Try the problem yourself first! Then load the solution.</div>}
          {sL&&<div style={{display:"flex",gap:8,color:T.text2,fontSize:13}}><Dots/> Loading...</div>}
          {solution&&<div style={{fontSize:13,lineHeight:1.85,color:T.text,whiteSpace:"pre-wrap"}}>{solution}</div>}
          {solution&&!done&&<div style={{marginTop:14}}><Button ch={`âœ“ Mark Complete (+${prob.xp} XP)`} v="green" full onClick={()=>markDone(selTopic,prob.id)}/></div>}
        </>}/>}
      </div>
    );
  }

  if (selTopic) {
    const topic = DSA_DATA[selTopic];
    const probs = topic.problems.filter(p=>allowed.includes(p.diff));

    return (
      <div style={{animation:"fi .2s ease"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:24}}>
          <Button ch="â† Topics" onClick={()=>setSelTopic(null)}/>
          <div style={{fontSize:20,fontWeight:700,color:T.text}}>{topic.icon} {selTopic}</div>
          <Tag ch={`${probs.filter(p=>completed[`${selTopic}_${p.id}`]).length}/${probs.length} done`} color="blue"/>
          {maxDiff!=="hard"&&<Tag ch={`${maxDiff.toUpperCase()} max (your level)`} color="amber"/>}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {probs.map((lv,i)=>{
            const done=completed[`${selTopic}_${lv.id}`];
            const prevDone = i===0||completed[`${selTopic}_${probs[i-1].id}`];
            const locked=!prevDone;
            return (
              <div key={lv.id} onClick={()=>!locked&&setActive({...lv,topic:selTopic})} style={{background:T.bg2,border:`1px solid ${done?T.a3+"40":locked?T.border:T.border2}`,borderRadius:12,padding:"16px 20px",cursor:locked?"not-allowed":"pointer",opacity:locked?.5:1,display:"flex",alignItems:"center",gap:14,transition:"all .15s"}}>
                <div style={{width:42,height:42,borderRadius:"50%",background:done?T.a3+"20":locked?T.bg3:topic.color+"20",border:`2px solid ${done?T.a3:locked?T.border:topic.color}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:700,color:done?T.a3:locked?T.text3:topic.color,flexShrink:0}}>
                  {done?"âœ“":locked?"ðŸ”’":lv.id}
                </div>
                <div style={{flex:1}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
                    <span style={{fontSize:14,fontWeight:500,color:done?T.text2:T.text}}>{lv.title}</span>
                    <span style={{fontSize:11,padding:"1px 7px",borderRadius:99,background:diffColor[lv.diff]+"20",color:diffColor[lv.diff],fontFamily:"'Space Mono',monospace"}}>{lv.diff}</span>
                  </div>
                  <div style={{fontSize:12,color:T.text3}}>{lv.concept}</div>
                </div>
                <div style={{textAlign:"right",flexShrink:0}}>
                  <div style={{fontFamily:"'Space Mono',monospace",fontSize:13,color:done?T.a3:T.a4}}>+{lv.xp} XP</div>
                  {!locked&&!done&&<div style={{fontSize:11,color:T.text3,marginTop:2}}>Start â†’</div>}
                </div>
              </div>
            );
          })}
        </div>
        {maxDiff!=="hard"&&<div style={{marginTop:16,padding:"12px 16px",background:"rgba(245,158,11,.06)",border:"1px solid rgba(245,158,11,.2)",borderRadius:10,fontSize:13,color:T.a4}}>
          ðŸ”’ Medium/Hard problems unlock as you level up. Current plan: <strong>{cfg.dsaConfig.label}</strong> â€” based on your {cfg.type==="SERVICE_ASPIRANT"?"service company target":"target LPA"}. Update profile to unlock harder levels.
        </div>}
      </div>
    );
  }

  const topics = Object.entries(DSA_DATA);
  return (
    <div style={{animation:"fi .2s ease"}}>
      <div style={{marginBottom:24}}>
        <div style={{fontSize:22,fontWeight:700,color:T.text}}>DSA Learning Paths</div>
        <div style={{fontSize:13,color:T.text2,marginTop:4}}>Level-by-level Â· Unlock as you progress Â· Personalized to {cfg.dsaConfig.label}</div>
      </div>

      <Card ch={<>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
          <div>
            <SH ch="Total Progress" style={{marginBottom:4}}/>
            <div style={{display:"flex",gap:16}}>
              <span style={{fontFamily:"'Space Mono',monospace",fontSize:20,fontWeight:700,color:T.a4}}>{totalXP} XP</span>
              <span style={{fontFamily:"'Space Mono',monospace",fontSize:20,fontWeight:700,color:T.a3}}>{totalDone} solved</span>
            </div>
          </div>
          <Tag ch={`Target: ${cfg.dsaConfig.label}`} color="blue"/>
        </div>
        <div style={{height:8,background:T.bg3,borderRadius:4,marginTop:12,overflow:"hidden"}}>
          <div style={{width:`${Math.min(100,(totalDone/Object.values(DSA_DATA).reduce((a,t)=>a+t.problems.length,0))*100)}%`,height:"100%",background:T.grad,borderRadius:4,transition:"width .6s"}}/>
        </div>
      </>} style={{marginBottom:20}}/>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:14}}>
        {topics.map(([name,data])=>{
          const probs=data.problems.filter(p=>allowed.includes(p.diff));
          const done=probs.filter(p=>completed[`${name}_${p.id}`]).length;
          const pct=Math.round((done/probs.length)*100);
          return (
            <div key={name} onClick={()=>setSelTopic(name)} style={{background:T.bg2,border:`1px solid ${pct===100?data.color+"40":T.border}`,borderRadius:14,padding:"18px 20px",cursor:"pointer",transition:"all .15s",boxShadow:pct===100?`0 0 20px ${data.color}18`:"none"}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                <span style={{fontSize:24}}>{data.icon}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:600,color:T.text}}>{name}</div>
                  <div style={{fontSize:11,color:T.text3}}>{probs.length} unlocked problems</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontFamily:"'Space Mono',monospace",fontSize:13,color:data.color}}>{done}/{probs.length}</div>
                </div>
              </div>
              <div style={{height:5,background:T.bg3,borderRadius:3}}>
                <div style={{width:`${pct}%`,height:"100%",background:data.color,borderRadius:3,transition:"width .5s"}}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
                <span style={{fontSize:11,color:T.text3}}>{pct}%</span>
                <span style={{fontSize:11,color:data.color}}>Go â†’</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}




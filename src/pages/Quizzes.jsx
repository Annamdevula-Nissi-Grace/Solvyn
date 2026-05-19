import { useState } from "react";
import { T } from "../utils/theme.js";
import { getStudentConfig } from "../utils/classifier.js";
import { QUIZZES } from "../data/quizzes.js";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";

export default function Quizzes({ profile }) {
  const cfg = getStudentConfig(profile);
  const [selCategory, setSelCategory] = useState(null);
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [answers, setAnswers] = useState([]);

  const categories = Object.keys(QUIZZES).filter(k => {
    if (k==="System Design") return cfg.systemDesign;
    if (k==="Aptitude") return cfg.aptitude || cfg.type!=="PRODUCT_ASPIRANT";
    return true;
  });

  const startQuiz = (cat) => { setSelCategory(cat); setQIdx(0); setPicked(null); setScore(0); setDone(false); setAnswers([]); };
  const reset = () => { setSelCategory(null); setQIdx(0); setPicked(null); setScore(0); setDone(false); setAnswers([]); };

  if (selCategory) {
    const qs = QUIZZES[selCategory];
    const q = qs[qIdx];

    const pickOpt = (i) => {
      if (picked!==null) return;
      setPicked(i);
      const correct = i===q.ans;
      if(correct) setScore(s=>s+1);
      setAnswers(a=>[...a,{q:q.q,picked:i,correct,explanation:q.exp}]);
    };

    const next = () => {
      if(qIdx<qs.length-1){ setQIdx(i=>i+1); setPicked(null); }
      else setDone(true);
    };

    if(done) return (
      <div style={{animation:"fi .2s ease"}}>
        <div style={{textAlign:"center",padding:"32px 0",marginBottom:24}}>
          <div style={{fontSize:48,marginBottom:12}}>{score>=qs.length*.8?"🎉":score>=qs.length*.5?"👍":"📚"}</div>
          <div style={{fontSize:26,fontWeight:700,color:T.text,marginBottom:6}}>Quiz Complete!</div>
          <div style={{fontSize:15,color:T.text2}}>You scored <span style={{color:score>=qs.length*.8?T.a3:score>=qs.length*.5?T.a4:"#ef4444",fontWeight:700}}>{score}/{qs.length}</span> on {selCategory}</div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
          {answers.map((a,i)=>(
            <Card key={i} accent={a.correct?T.a3:"#ef4444"} ch={<>
              <div style={{fontSize:13,fontWeight:500,color:T.text,marginBottom:6}}>{i+1}. {a.q}</div>
              <div style={{fontSize:12,color:a.correct?T.a3:"#ef4444",marginBottom:4}}>{a.correct?"✓ Correct":"✗ Wrong — "+QUIZZES[selCategory][i].opts[QUIZZES[selCategory][i].ans]}</div>
              <div style={{fontSize:12,color:T.text2,lineHeight:1.6}}>💡 {a.explanation}</div>
            </>}/>
          ))}
        </div>
        <div style={{display:"flex",gap:8}}>
          <Button ch="Try Again" onClick={()=>startQuiz(selCategory)} v="primary"/>
          <Button ch="← All Quizzes" onClick={reset}/>
        </div>
      </div>
    );

    return (
      <div style={{animation:"fi .2s ease"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
          <Button ch="← Quizzes" onClick={reset}/>
          <div style={{fontSize:14,color:T.text2}}>{selCategory} · Q{qIdx+1}/{qs.length}</div>
          <div style={{marginLeft:"auto",fontFamily:"'Space Mono',monospace",fontSize:13,color:T.a4}}>Score: {score}</div>
        </div>

        <div style={{height:4,background:T.bg3,borderRadius:2,marginBottom:20,overflow:"hidden"}}>
          <div style={{width:`${(qIdx/qs.length)*100}%`,height:"100%",background:T.grad,borderRadius:2,transition:"width .3s"}}/>
        </div>

        <Card ch={<>
          <div style={{fontSize:16,fontWeight:600,color:T.text,lineHeight:1.6,marginBottom:20}}>{q.q}</div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {q.opts.map((opt,i)=>{
              const sel=picked===i;
              const correct=i===q.ans;
              let bg=T.bg3, border=T.border2, color=T.text2;
              if(picked!==null){
                if(correct){bg="rgba(16,185,129,.1)";border=T.a3;color=T.a3;}
                else if(sel&&!correct){bg="rgba(239,68,68,.1)";border="#ef4444";color="#ef4444";}
              } else if(sel){bg="rgba(99,102,241,.1)";border=T.accent;color=T.accent;}
              return <div key={i} onClick={()=>pickOpt(i)} style={{padding:"12px 16px",borderRadius:10,cursor:picked!==null?"default":"pointer",border:`1px solid ${border}`,background:bg,color,transition:"all .15s",fontSize:14,display:"flex",alignItems:"center",gap:10}}>
                <span style={{width:22,height:22,borderRadius:"50%",border:`1px solid ${border}`,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:11,fontFamily:"'Space Mono',monospace",flexShrink:0,color}}>{String.fromCharCode(65+i)}</span>
                {opt}
                {picked!==null&&correct&&<span style={{marginLeft:"auto",color:T.a3}}>✓</span>}
              </div>;
            })}
          </div>
          {picked!==null&&<div style={{marginTop:16,padding:"12px 14px",background:"rgba(99,102,241,.06)",borderLeft:`3px solid ${T.accent}`,borderRadius:"0 10px 10px 0",fontSize:13,color:T.text2,lineHeight:1.7}}>
            💡 {q.exp}
          </div>}
          {picked!==null&&<div style={{marginTop:12}}>
            <Button ch={qIdx<qs.length-1?"Next Question →":"See Results →"} v="primary" onClick={next}/>
          </div>}
        </>}/>
      </div>
    );
  }

  return (
    <div style={{animation:"fi .2s ease"}}>
      <div style={{marginBottom:24}}>
        <div style={{fontSize:22,fontWeight:700,color:T.text}}>Practice Quizzes</div>
        <div style={{fontSize:13,color:T.text2,marginTop:4}}>Adaptive quizzes tailored to your track · Instant explanations on every question</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:14}}>
        {categories.map(cat=>{
          const qs=QUIZZES[cat];
          const icons={Python:"🐍",SQL:"🗄️",Aptitude:"🧮","System Design":"🏗️",English:"📖",OOP:"🔷"};
          const colors={Python:"#f59e0b",SQL:"#6366f1",Aptitude:"#10b981","System Design":"#14b8a6",English:"#ec4899",OOP:"#8b5cf6"};
          const color=colors[cat]||T.accent;
          return (
            <div key={cat} onClick={()=>startQuiz(cat)} style={{background:T.bg2,border:`1px solid ${T.border}`,borderRadius:14,padding:"20px",cursor:"pointer",transition:"all .15s",textAlign:"center"}}>
              <div style={{fontSize:36,marginBottom:10}}>{icons[cat]||"📝"}</div>
              <div style={{fontSize:15,fontWeight:600,color:T.text,marginBottom:4}}>{cat}</div>
              <div style={{fontSize:12,color:T.text3,marginBottom:12}}>{qs.length} questions</div>
              <Button ch="Start Quiz →" v="outline" full style={{color,borderColor:color}}/>
            </div>
          );
        })}
      </div>
    </div>
  );
}

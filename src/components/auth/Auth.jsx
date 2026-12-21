import { useEffect, useState } from "react";
import { T, inputStyle as inp } from "../../utils/theme.js";
import { db } from "../../utils/storage.js";
import Card from "../ui/Card.jsx";
import Button from "../ui/Button.jsx";
import { Loader as Dots } from "../ui/Loader.jsx";

function createDemoWorkspace(onAuth) {
  const email = "nissi.demo@solvyn.app";
  const u = { email, name: "Nissi Grace", onboarded: true };
  const profile = {
    name: "Nissi Grace",
    email,
    college: "SRKR Engineering College",
    branch: "AI & Machine Learning",
    targetRole: "Software & AI/ML Engineer",
    companies: ["Microsoft", "Amazon", "Google", "Infosys", "Deloitte"],
    codingLevel: 4,
    hours: 2.5,
    monthsLeft: 8,
    targetLPA: "12-20",
    weakest: "Dynamic Programming & System Design",
    studentType: "MIXED",
    onboarded: true,
    startDate: new Date().toISOString().split("T")[0],
  };
  const users = db.get("users", {});
  users[email] = { ...u, pass: "demo1234" };
  db.set("users", users);
  db.set(`profile_${email}`, profile);
  db.set("cu", u);
  onAuth(u);
}

export function Logo({ onContinue, onDemo }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 250);
    const t2 = setTimeout(() => setPhase(2), 650);
    const t3 = setTimeout(() => setPhase(3), 1050);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, []);

  return (
    <div style={{ minHeight:"100vh",background:T.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden",fontFamily:"'Outfit',sans-serif" }}>
      <div style={{ position:"fixed",top:"15%",left:"20%",width:500,height:500,borderRadius:"50%",background:"radial-gradient(circle,rgba(99,102,241,.1) 0%,transparent 70%)",pointerEvents:"none",animation:"glow 4s infinite" }}/>
      <div style={{ position:"fixed",bottom:"20%",right:"15%",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(139,92,246,.08) 0%,transparent 70%)",pointerEvents:"none",animation:"glow 5s 1s infinite" }}/>

      <div style={{ opacity:phase>=1?1:0,transform:phase>=1?"scale(1)":"scale(.85)",transition:"all .55s cubic-bezier(.34,1.56,.64,1)",textAlign:"center",marginBottom:28 }}>
        <div style={{ width:90,height:90,borderRadius:24,background:T.grad,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px",boxShadow:"0 0 60px rgba(99,102,241,.4)",fontSize:42 }}>⬡</div>
        <div style={{ fontFamily:"'Outfit',sans-serif",fontSize:48,fontWeight:800,letterSpacing:"-.02em",background:T.grad,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>Solvyn</div>
        <div style={{ fontSize:16,color:T.text2,marginTop:6,letterSpacing:".05em" }}>AI-powered career platform for students</div>
      </div>

      <div style={{ opacity:phase>=2?1:0,transform:phase>=2?"translateY(0)":"translateY(14px)",transition:"all .5s ease .15s",textAlign:"center",marginBottom:40,maxWidth:460,padding:"0 16px" }}>
        <div style={{ fontSize:15,color:T.text2,lineHeight:1.8 }}>
          Adaptive learning · Smart DSA paths · Company briefings<br/>
          <span style={{ color:T.accent }}>Personalized</span> to your target company, role & timeline
        </div>
      </div>

      <div style={{ opacity:phase>=3?1:0,transform:phase>=3?"translateY(0)":"translateY(12px)",transition:"all .45s ease .15s",display:"flex",flexDirection:"column",alignItems:"center",gap:10 }}>
        <div style={{ display:"flex",flexWrap:"wrap",justifyContent:"center",gap:12 }}>
          <button onClick={onContinue} style={{ padding:"13px 32px",borderRadius:12,background:T.grad,color:"#fff",border:"none",cursor:"pointer",fontSize:15,fontWeight:600,fontFamily:"'Outfit',sans-serif",boxShadow:"0 0 36px rgba(99,102,241,.32)",letterSpacing:".01em" }}>
            Get Started →
          </button>
          {onDemo && (
            <button onClick={onDemo} style={{ padding:"13px 24px",borderRadius:12,background:T.bg3,color:T.text,border:`1px solid ${T.border2}`,cursor:"pointer",fontSize:15,fontWeight:600,fontFamily:"'Outfit',sans-serif" }}>
              Try Instant Demo Workspace
            </button>
          )}
        </div>
        <div style={{ textAlign:"center",marginTop:6,fontSize:12,color:T.text3 }}>Free · Instant local workspace · No signup required for demo</div>
      </div>

      <div style={{ position:"fixed",bottom:28,display:"flex",gap:36,opacity:phase>=3?.6:0,transition:"opacity .8s .3s" }}>
        {[["9 DSA Topics","Structured paths"],["5 Quiz Types","Adaptive quizzes"],["Company Briefs","Hiring & prep tracks"]].map(([a,b])=>(
          <div key={a} style={{ textAlign:"center" }}>
            <div style={{ fontSize:14,fontWeight:600,color:T.text }}>{a}</div>
            <div style={{ fontSize:11,color:T.text3 }}>{b}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setErr("");
    if (!email.trim()) return setErr("Email is required");
    if (pass.length < 6) return setErr("Password must be 6+ characters");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const users = db.get("users", {});
    if (mode === "signup") {
      if (users[email]) {
        setErr("Account already exists — sign in");
        setLoading(false);
        return;
      }
      const u = { email, name: name || email.split("@")[0], onboarded: false };
      users[email] = { ...u, pass };
      db.set("users", users);
      db.set("cu", u);
      onAuth(u);
    } else {
      const u = users[email];
      if (!u || u.pass !== pass) {
        setErr("Invalid email or password — or click 'Launch Instant Demo' below");
        setLoading(false);
        return;
      }
      db.set("cu", { email: u.email, name: u.name, onboarded: u.onboarded });
      onAuth(u);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:"100vh",background:T.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:"'Outfit',sans-serif" }}>
      <div style={{ position:"fixed",top:"25%",right:"20%",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(99,102,241,.07) 0%,transparent 70%)",pointerEvents:"none" }}/>
      <div style={{ width:"100%",maxWidth:420,animation:"pop .3s ease" }}>
        <div style={{ textAlign:"center",marginBottom:24 }}>
          <div style={{ width:48,height:48,borderRadius:14,background:T.grad,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px",fontSize:22 }}>⬡</div>
          <div style={{ fontFamily:"'Outfit',sans-serif",fontSize:24,fontWeight:800,color:T.text }}>Solvyn</div>
          <div style={{ fontSize:13,color:T.text2,marginTop:4 }}>{mode==="login"?"Welcome back":"Create your account"}</div>
        </div>
        <Card ch={<>
          <button
            onClick={() => createDemoWorkspace(onAuth)}
            style={{ width:"100%",padding:"11px 14px",marginBottom:14,background:"rgba(99,102,241,.14)",border:`1px solid ${T.accent}`,borderRadius:10,color:T.text,cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"inherit" }}
          >
            ⚡ Launch Instant Demo Workspace (Recruiter Preview)
          </button>
          <div style={{ display:"flex",gap:8,marginBottom:16 }}>
            {["google","github"].map((p) => (
              <button key={p} onClick={() => { const u={email:`${p}@${p}.com`,name:p+" User",onboarded:false}; db.set("cu",u); onAuth(u); }} style={{ flex:1,padding:"10px",background:T.bg3,border:`1px solid ${T.border2}`,borderRadius:10,color:T.text2,cursor:"pointer",fontSize:13,fontFamily:"inherit" }}>
                {p==="google"?"G ":"⌥ "}{p.charAt(0).toUpperCase()+p.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ textAlign:"center",fontSize:11,color:T.text3,marginBottom:14 }}>— or email —</div>
          <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
            {mode==="signup"&&<input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Full name" style={inp}/>}
            <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email address" style={inp}/>
            <input type="password" value={pass} onChange={(e)=>setPass(e.target.value)} placeholder="Password (6+ chars)" style={inp} onKeyDown={(e)=>e.key==="Enter"&&submit()}/>
            {err&&<div style={{ fontSize:12,color:"#ef4444",padding:"8px 12px",background:"rgba(239,68,68,.08)",borderRadius:8 }}>{err}</div>}
            <Button ch={loading?<Dots/>:mode==="login"?"Sign In →":"Create Account →"} v="primary" full onClick={submit} disabled={loading}/>
          </div>
          <div style={{ textAlign:"center",marginTop:14,fontSize:13,color:T.text2 }}>
            {mode==="login"?<>No account? <span onClick={()=>setMode("signup")} style={{ color:T.accent,cursor:"pointer" }}>Sign up</span></>:<>Have account? <span onClick={()=>setMode("login")} style={{ color:T.accent,cursor:"pointer" }}>Sign in</span></>}
          </div>
        </>}/>
      </div>
    </div>
  );
}
export { createDemoWorkspace };

import { T } from "../../utils/theme.js";
import { getStudentConfig } from "../../utils/classifier.js";
import Card from "../ui/Card.jsx";
import Button from "../ui/Button.jsx";
import { SectionHeader as SH } from "../ui/Loader.jsx";

export default function ClassBanner({ profile, onStart }) {
  const cfg = getStudentConfig(profile);
  return (
    <div style={{ minHeight:"100vh",background:T.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:"'Outfit',sans-serif" }}>
            <div style={{ width:"100%",maxWidth:560,animation:"pop .4s ease" }}>
        <div style={{ textAlign:"center",marginBottom:28 }}>
          <div style={{ fontSize:56,marginBottom:12 }}>{cfg.emoji}</div>
          <div style={{ fontFamily:"'Space Mono',monospace",fontSize:11,color:T.text3,textTransform:"uppercase",letterSpacing:".1em",marginBottom:8 }}>You are classified as</div>
          <div style={{ fontSize:26,fontWeight:700,color:cfg.color }}>{cfg.label}</div>
          <div style={{ fontSize:14,color:T.text2,marginTop:10,lineHeight:1.7,maxWidth:420,margin:"12px auto 0" }}>{cfg.message}</div>
        </div>

        <Card ch={<>
          <SH ch="Your personalized focus areas"/>
          <div style={{ display:"flex",flexWrap:"wrap",gap:7,marginBottom:20 }}>
            {cfg.focus.map(f=><span key={f} style={{ padding:"6px 12px",borderRadius:99,background:`${cfg.color}15`,border:`1px solid ${cfg.color}35`,color:cfg.color,fontSize:12,fontWeight:500 }}>{f}</span>)}
          </div>

          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:20 }}>
            {[
              {l:"DSA Level",v:cfg.dsaConfig.label,c:T.accent},
              {l:"Aptitude",v:cfg.aptitude?"Required":"Not priority",c:cfg.aptitude?T.a4:T.text3},
              {l:"System Design",v:cfg.systemDesign?"Included":"Not yet",c:cfg.systemDesign?T.a3:T.text3},
            ].map(s=>(
              <div key={s.l} style={{ textAlign:"center",padding:"10px",background:T.bg3,borderRadius:10 }}>
                <div style={{ fontSize:13,fontWeight:600,color:s.c }}>{s.v}</div>
                <div style={{ fontSize:10,color:T.text3,marginTop:3 }}>{s.l}</div>
              </div>
            ))}
          </div>

          <Button ch="Enter My Workspace →" v="primary" full onClick={onStart}/>
        </>}/>
      </div>
    </div>
  );
}

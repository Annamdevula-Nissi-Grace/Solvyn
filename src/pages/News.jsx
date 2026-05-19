import { useState } from "react";
import { T } from "../utils/theme.js";
import { generateAI } from "../utils/ai.js";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import { Loader as Dots } from "../components/ui/Loader.jsx";

export default function News({ profile }) {
  const companies = profile?.companies || ["Microsoft"];
  const [sel, setSel] = useState(companies[0]);
  const [news, setNews] = useState({});
  const [loading, setLoading] = useState({});
  const [fetched, setFetched] = useState({});

  const fetchNews = async (co) => {
    if(loading[co]) return;
    setLoading(l=>({...l,[co]:true}));
    setNews(d=>({...d,[co]:""}));
    try {
      const r = await generateAI(
        `Search the web RIGHT NOW for the latest news about ${co} (past 2-3 weeks). Find specifically:

ðŸ”¥ VACANCIES & HIRING
Any open internships, jobs, campus drives by ${co} in India for freshers/students. Include: role names, eligibility, deadlines, apply links.

ðŸ† HACKATHONS & COMPETITIONS
Any upcoming hackathons, coding contests, challenges by ${co}. Include dates, registration links.

ðŸ“œ FREE CERTIFICATIONS & COURSES
Free learning programs, certifications, or training by ${co} for students.

ðŸ“¢ KEY ANNOUNCEMENTS
2-3 major updates from ${co} in AI/products/hiring students should know about.

Format each section with bullet points. Include actual dates and links you find. If nothing found in a category, write "None found this week."`,
        `Real-time career news analyst for Indian students. Today: ${new Date().toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}.`,
        true
      );
      setNews(d=>({...d,[co]:r}));
      setFetched(f=>({...f,[co]:new Date().toLocaleTimeString()}));
    } catch(e) { setNews(d=>({...d,[co]:"Error: "+e.message})); }
    setLoading(l=>({...l,[co]:false}));
  };

  return (
    <div style={{animation:"fi .2s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12,marginBottom:20}}>
        <div>
          <div style={{fontSize:22,fontWeight:700,color:T.text}}>Company News & Opportunities</div>
          <div style={{fontSize:13,color:T.text2,marginTop:4}}>Live web search Â· Vacancies Â· Hackathons Â· Free certifications Â· Latest announcements</div>
        </div>
        <Button ch="ðŸŒ Fetch Live News" v="primary" onClick={()=>fetchNews(sel)} disabled={loading[sel]}/>
      </div>

      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:20}}>
        {companies.map(c=>(
          <div key={c} onClick={()=>setSel(c)} style={{padding:"7px 14px",borderRadius:99,cursor:"pointer",fontSize:13,border:`1px solid ${sel===c?T.accent:T.border2}`,background:sel===c?"rgba(99,102,241,.12)":T.bg3,color:sel===c?T.accent:T.text2,transition:"all .15s",display:"flex",alignItems:"center",gap:6}}>
            {c}
            {loading[c]&&<span style={{width:6,height:6,borderRadius:"50%",background:T.accent,animation:"dot 1s infinite"}}/>}
            {fetched[c]&&!loading[c]&&<span style={{width:6,height:6,borderRadius:"50%",background:T.a3}}/>}
          </div>
        ))}
      </div>

      <Card ch={<>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:10}}>
          <div>
            <div style={{fontSize:16,fontWeight:600,color:T.text}}>{sel}</div>
            {fetched[sel]&&<div style={{fontSize:11,color:T.text3,marginTop:2}}>Last fetched: {fetched[sel]}</div>}
          </div>
        </div>
        {!news[sel]&&!loading[sel]&&(
          <div style={{textAlign:"center",padding:"48px 20px"}}>
            <div style={{fontSize:40,marginBottom:12}}>ðŸŒ</div>
            <div style={{fontSize:15,fontWeight:500,color:T.text,marginBottom:6}}>Fetch live news for {sel}</div>
            <div style={{fontSize:13,color:T.text2}}>Gemini with Google Search will fetch vacancies, hackathons, free certifications, and latest news</div>
          </div>
        )}
        {loading[sel]&&<div style={{textAlign:"center",padding:"40px 0"}}><Dots/><div style={{fontSize:13,color:T.text2,marginTop:12}}>Searching the web for {sel} opportunities...</div></div>}
        {news[sel]&&!loading[sel]&&<div style={{fontSize:13,lineHeight:1.9,color:T.text,whiteSpace:"pre-wrap"}}>{news[sel]}</div>}
      </>}/>
    </div>
  );
}




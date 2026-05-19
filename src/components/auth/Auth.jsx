import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db as firebaseDb, googleProvider, githubProvider } from "../../firebase";
import { T, inputStyle as inp } from "../../utils/theme.js";
import { db as localDb } from "../../utils/storage.js";
import Card from "../ui/Card.jsx";
import Button from "../ui/Button.jsx";
import { Loader as Dots } from "../ui/Loader.jsx";

export function Logo({ onContinue }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400);
    const t2 = setTimeout(() => setPhase(2), 1200);
    const t3 = setTimeout(() => setPhase(3), 2200);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", fontFamily: "'Outfit',sans-serif" }}>
      <div style={{ position: "fixed", top: "15%", left: "20%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle,rgba(99,102,241,.1) 0%,transparent 70%)", pointerEvents: "none", animation: "glow 4s infinite" }} />
      <div style={{ position: "fixed", bottom: "20%", right: "15%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle,rgba(139,92,246,.08) 0%,transparent 70%)", pointerEvents: "none", animation: "glow 5s 1s infinite" }} />

      <div style={{ opacity: phase >= 1 ? 1 : 0, transform: phase >= 1 ? "scale(1)" : "scale(.8)", transition: "all .7s cubic-bezier(.34,1.56,.64,1)", textAlign: "center", marginBottom: 32 }}>
        <div style={{ width: 90, height: 90, borderRadius: 24, background: T.grad, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", boxShadow: "0 0 60px rgba(99,102,241,.4)", fontSize: 42 }}>?</div>
        <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 48, fontWeight: 800, letterSpacing: "-.02em", background: T.grad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Solvyn</div>
        <div style={{ fontSize: 16, color: T.text2, marginTop: 6, letterSpacing: ".05em" }}>AI-powered career platform for students</div>
      </div>

      <div style={{ opacity: phase >= 2 ? 1 : 0, transform: phase >= 2 ? "translateY(0)" : "translateY(16px)", transition: "all .6s ease .3s", textAlign: "center", marginBottom: 48, maxWidth: 440 }}>
        <div style={{ fontSize: 15, color: T.text2, lineHeight: 1.8 }}>
          Adaptive learning · Smart DSA paths · Real-time company news<br />
          <span style={{ color: T.accent }}>Personalized</span> to your target company, role & timeline
        </div>
      </div>

      <div style={{ opacity: phase >= 3 ? 1 : 0, transform: phase >= 3 ? "translateY(0)" : "translateY(12px)", transition: "all .5s ease .2s" }}>
        <button
          onClick={onContinue}
          style={{ padding: "14px 40px", borderRadius: 12, background: T.grad, color: "#fff", border: "none", cursor: "pointer", fontSize: 16, fontWeight: 600, fontFamily: "'Outfit',sans-serif", boxShadow: "0 0 40px rgba(99,102,241,.35)", letterSpacing: ".01em", transition: "transform .2s" }}
          onMouseEnter={(e) => (e.target.style.transform = "scale(1.03)")}
          onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
        >
          Get Started ?
        </button>
        <div style={{ textAlign: "center", marginTop: 14, fontSize: 12, color: T.text3 }}>Free · No credit card required</div>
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

  const resolveUserState = async (firebaseUser) => {
    const userRef = doc(firebaseDb, "users", firebaseUser.uid);
    const snap = await getDoc(userRef);
    const existing = snap.exists() ? snap.data() : {};

    const authUser = {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
      onboarded: Boolean(existing.onboarded),
    };

    await setDoc(
      userRef,
      {
        uid: authUser.uid,
        email: authUser.email,
        name: authUser.name,
        onboarded: authUser.onboarded,
        createdAt: existing.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    if (existing.profile && authUser.email) {
      localDb.set(`profile_${authUser.email}`, existing.profile);
    }
    localDb.set("cu", authUser);
    return authUser;
  };

  const handleFirebaseLogin = async (provider) => {
    setErr("");
    setLoading(true);
    try {
      const { user } = await signInWithPopup(auth, provider);
      const authUser = await resolveUserState(user);
      onAuth(authUser);
    } catch (error) {
      setErr(error?.message || "Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  };

  const submit = async () => {
    setErr("");
    if (!email.trim()) return setErr("Email is required");
    if (pass.length < 6) return setErr("Password must be 6+ characters");

    try {
      setLoading(true);
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        const authUser = await resolveUserState(auth.currentUser || cred.user);
        onAuth(authUser);
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
        const authUser = await resolveUserState(cred.user);
        onAuth(authUser);
      }
    } catch (error) {
      setErr(error?.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Outfit',sans-serif" }}>
      <div style={{ position: "fixed", top: "25%", right: "20%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle,rgba(99,102,241,.07) 0%,transparent 70%)", pointerEvents: "none" }} />
      <div style={{ width: "100%", maxWidth: 420, animation: "pop .3s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: T.grad, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", fontSize: 22 }}>?</div>
          <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 24, fontWeight: 800, color: T.text }}>Solvyn</div>
          <div style={{ fontSize: 13, color: T.text2, marginTop: 4 }}>{mode === "login" ? "Welcome back" : "Create your account"}</div>
        </div>

        <Card
          ch={
            <>
              <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
                <button onClick={() => handleFirebaseLogin(googleProvider)} style={{ flex: 1, padding: "10px", background: T.bg3, border: `1px solid ${T.border2}`, borderRadius: 10, color: T.text2, cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>
                  G Google
                </button>
                <button onClick={() => handleFirebaseLogin(githubProvider)} style={{ flex: 1, padding: "10px", background: T.bg3, border: `1px solid ${T.border2}`, borderRadius: 10, color: T.text2, cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>
                  ? Github
                </button>
              </div>

              <div style={{ textAlign: "center", fontSize: 11, color: T.text3, marginBottom: 14 }}>— or —</div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {mode === "signup" && <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" style={inp} />}
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" style={inp} />
                <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Password (6+ chars)" style={inp} onKeyDown={(e) => e.key === "Enter" && submit()} />
                {err && <div style={{ fontSize: 12, color: "#ef4444", padding: "8px 12px", background: "rgba(239,68,68,.08)", borderRadius: 8 }}>{err}</div>}
                <Button ch={loading ? <Dots /> : mode === "login" ? "Sign In ?" : "Create Account ?"} v="primary" full onClick={submit} disabled={loading} />
              </div>

              <div style={{ textAlign: "center", marginTop: 14, fontSize: 13, color: T.text2 }}>
                {mode === "login" ? (
                  <>
                    No account? <span onClick={() => setMode("signup")} style={{ color: T.accent, cursor: "pointer" }}>Sign up</span>
                  </>
                ) : (
                  <>
                    Have account? <span onClick={() => setMode("login")} style={{ color: T.accent, cursor: "pointer" }}>Sign in</span>
                  </>
                )}
              </div>
            </>
          }
        />
      </div>
    </div>
  );
}


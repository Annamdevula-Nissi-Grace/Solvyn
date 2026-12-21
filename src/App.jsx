import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Logo, createDemoWorkspace } from "./components/auth/Auth.jsx";
import Auth from "./components/auth/Auth.jsx";
import Layout from "./components/layout/Layout.jsx";
import ClassBanner from "./components/onboarding/ClassBanner.jsx";
import Onboarding from "./components/onboarding/Onboarding.jsx";
import TodayPage from "./components/today/TodayPage.jsx";
import DSA from "./pages/DSA.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import News from "./pages/News.jsx";
import Quizzes from "./pages/Quizzes.jsx";
import Settings from "./pages/Settings.jsx";
import { db } from "./utils/storage.js";

export default function App() {
  const [screen, setScreen] = useState(() => {
    const u = db.get("cu", null);
    if (!u) return "logo";
    const p = db.get(`profile_${u.email}`, null);
    if (p?.onboarded) return "app";
    return "logo";
  });
  const [user, setUser] = useState(() => db.get("cu", null));
  const [profile, setProfile] = useState(() => {
    const u = db.get("cu", null);
    return u ? db.get(`profile_${u.email}`, null) : null;
  });

  const handleAuth = (u) => {
    setUser(u);
    const p = db.get(`profile_${u.email}`, null);
    setProfile(p);
    setScreen(p?.onboarded ? "app" : "onboarding");
  };
  const handleOnboard = (p) => {
    setProfile(p);
    setScreen("banner");
  };
  const handleSignOut = () => {
    db.set("cu", null);
    setUser(null);
    setProfile(null);
    setScreen("logo");
  };

  if (screen === "logo") return <Logo onContinue={() => setScreen("auth")} onDemo={() => createDemoWorkspace(handleAuth)} />;
  if (screen === "auth") return <Auth onAuth={handleAuth} />;
  if (screen === "onboarding") return <Onboarding user={user} onDone={handleOnboard} />;
  if (screen === "banner") return <ClassBanner profile={profile} onStart={() => setScreen("app")} />;

  return (
    <Layout profile={profile} user={user} onSignOut={handleSignOut}>
      <Routes>
        <Route path="/" element={<TodayPage profile={profile} user={user} />} />
        <Route path="/dashboard" element={<Dashboard profile={profile} user={user} />} />
        <Route path="/dsa" element={<DSA profile={profile} user={user} />} />
        <Route path="/quizzes" element={<Quizzes profile={profile} user={user} />} />
        <Route path="/news" element={<News profile={profile} user={user} />} />
        <Route path="/settings" element={<Settings profile={profile} user={user} onSignOut={handleSignOut} onReonboard={() => setScreen("onboarding")} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

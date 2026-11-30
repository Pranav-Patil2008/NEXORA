import { useEffect, useMemo, useState } from "react";
import { Flame, Gem, Shield, Sparkles, Trophy, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { gamificationService } from "../../services";

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

const fallback = {
  level: 1,
  xp: 0,
  progress: 0,
  currentLevelXP: 0,
  nextLevelXP: 100,
  rank: null,
  streak: 0,
  coins: 0,
  achievementCount: 0,
};

export default function QuestHUD({ compact = false }) {
  const [profile, setProfile] = useState(fallback);

  useEffect(() => {
    let alive = true;
    gamificationService
      .getProfile()
      .then((response) => {
        if (!alive) return;
        const data = unwrap(response);
        if (data && typeof data === "object") setProfile({ ...fallback, ...data });
      })
      .catch(() => {
        // Gamification is enhancement UI; never block the page if it is unavailable.
      });
    return () => { alive = false; };
  }, []);

  const progress = Math.min(100, Math.max(0, Number(profile.progress) || 0));
  const next = Math.max(1, Number(profile.nextLevelXP) || 1);
  const current = Math.max(0, Number(profile.currentLevelXP) || 0);
  const xp = Math.max(0, Number(profile.xp) || 0);
  const streak = Math.max(0, Number(profile.streak) || 0);
  const coins = Math.max(0, Number(profile.coins) || 0);
  const rank = profile.rank ? `#${profile.rank}` : "—";

  const levelTitle = useMemo(() => {
    if (profile.level >= 20) return "Legend";
    if (profile.level >= 10) return "Champion";
    if (profile.level >= 5) return "Rising Star";
    return "Campus Rookie";
  }, [profile.level]);

  if (compact) {
    return (
      <Link to="/quest" className="nx-quest-mini" aria-label="Open Quest Hub">
        <span className="nx-quest-mini-icon"><Zap size={15} /></span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[10px] font-black uppercase tracking-[0.16em] text-violet-500">Level {profile.level}</span>
          <span className="block truncate text-xs font-black">{xp} XP · {levelTitle}</span>
        </span>
        <span className="nx-xp-ring" style={{ "--nx-progress": `${progress}%` }}>{Math.round(progress)}%</span>
      </Link>
    );
  }

  return (
    <section className="nx-quest-hud" aria-label="NEXORA progression">
      <div className="nx-quest-hud-main">
        <div className="nx-quest-avatar"><Shield size={20} /></div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="nx-quest-kicker">Quest progression</span>
            <span className="nx-quest-title">Level {profile.level} · {levelTitle}</span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div className="nx-quest-progress"><span style={{ width: `${progress}%` }} /></div>
            <span className="shrink-0 text-[11px] font-black text-slate-500 dark:text-slate-400">{current}/{next} XP</span>
          </div>
        </div>
        <Link to="/quest" className="nx-btn-secondary hidden sm:inline-flex"><Sparkles size={15} /> Quest Hub</Link>
      </div>
      <div className="nx-quest-stats">
        <div><Zap size={14} /><b>{xp}</b><span>XP</span></div>
        <div><Flame size={14} /><b>{streak}</b><span>streak</span></div>
        <div><Gem size={14} /><b>{coins}</b><span>coins</span></div>
        <div><Trophy size={14} /><b>{rank}</b><span>rank</span></div>
      </div>
    </section>
  );
}

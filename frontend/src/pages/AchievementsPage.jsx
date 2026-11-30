import { useEffect, useMemo, useState } from "react";
import { Award, CheckCircle2, LockKeyhole, RefreshCw, Sparkles, Trophy, Zap } from "lucide-react";
import { gamificationService } from "../services";

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;
const safeArray = (value) => Array.isArray(value) ? value : [];

export default function AchievementsPage() {
  const [items, setItems] = useState([]);
  const [definitions, setDefinitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [earnedResponse, definitionsResponse] = await Promise.all([
        gamificationService.getAchievements(),
        gamificationService.getAchievementDefinitions(),
      ]);
      setItems(safeArray(unwrap(earnedResponse)));
      setDefinitions(safeArray(unwrap(definitionsResponse)));
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Could not load your achievement vault.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const earned = useMemo(() => new Set(items.map((item) => item.achievementKey)), [items]);
  const unlocked = definitions.filter((item) => earned.has(item.key)).length;
  const totalXP = definitions.filter((item) => earned.has(item.key)).reduce((sum, item) => sum + Number(item.points || 0), 0);
  const completion = definitions.length ? Math.round((unlocked / definitions.length) * 100) : 0;

  if (loading) {
    return (
      <div className="nx-page min-h-[60vh] grid place-items-center">
        <div className="nx-card w-full max-w-xl p-8 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300"><Sparkles className="animate-pulse" /></div>
          <h1 className="mt-4 text-xl font-black">Opening your achievement vault…</h1>
          <p className="mt-2 text-sm text-slate-500">Checking your badges, milestones and campus reputation.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="nx-page min-h-[60vh] grid place-items-center">
        <div className="nx-card w-full max-w-xl p-8 text-center">
          <p className="font-black text-rose-600">Achievement vault unavailable</p>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <button type="button" onClick={load} className="nx-btn-primary mt-5"><RefreshCw size={16} /> Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="nx-page pb-14">
      <div className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 lg:px-8">
        <section className="nx-hero overflow-hidden">
          <div className="relative z-10 grid gap-7 px-6 py-8 sm:px-10 lg:grid-cols-[1.3fr_.7fr]">
            <div>
              <span className="nx-chip bg-white/10 text-violet-100 ring-1 ring-white/15"><Trophy size={14} /> REPUTATION VAULT</span>
              <h1 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl">Collect proof that you showed up.</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Achievements turn real campus participation into visible progress. Unlock badges, earn XP and build a reputation others can see.</p>
            </div>
            <div className="rounded-3xl border border-white/15 bg-black/20 p-5 text-white backdrop-blur">
              <p className="text-xs font-black uppercase tracking-[.18em] text-cyan-200">Vault completion</p>
              <p className="mt-1 text-5xl font-black">{completion}%</p>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400" style={{ width: `${completion}%` }} /></div>
              <p className="mt-2 text-xs font-bold text-slate-300">{unlocked} of {definitions.length} badges unlocked · {totalXP} XP earned</p>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="nx-stat"><Zap size={19} className="text-violet-500" /><p className="mt-3 text-xs font-black uppercase tracking-wider text-slate-400">Badge XP</p><p className="mt-1 text-3xl font-black">{totalXP}</p></div>
          <div className="nx-stat"><Award size={19} className="text-amber-500" /><p className="mt-3 text-xs font-black uppercase tracking-wider text-slate-400">Unlocked</p><p className="mt-1 text-3xl font-black">{unlocked}</p></div>
          <div className="nx-stat"><LockKeyhole size={19} className="text-cyan-500" /><p className="mt-3 text-xs font-black uppercase tracking-wider text-slate-400">Still hunting</p><p className="mt-1 text-3xl font-black">{Math.max(0, definitions.length - unlocked)}</p></div>
        </section>

        <section className="mt-7">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div><p className="nx-section-label">Achievement board</p><h2 className="nx-section-title">Your campus trophy shelf</h2><p className="nx-section-copy">Locked badges stay visible so your next objective is always clear.</p></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {definitions.map((achievement) => {
              const isEarned = earned.has(achievement.key);
              return (
                <article key={achievement.key} className={`nx-card relative overflow-hidden p-5 ${isEarned ? "ring-1 ring-violet-200 dark:ring-violet-400/20" : "opacity-80"}`}>
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${isEarned ? "bg-gradient-to-br from-violet-100 to-cyan-100 dark:from-violet-400/10 dark:to-cyan-400/10" : "bg-slate-100 grayscale dark:bg-white/5"}`}>{achievement.icon || "🏆"}</div>
                  <div className="mt-5 flex items-start justify-between gap-3"><h3 className="font-black">{achievement.name}</h3>{isEarned ? <CheckCircle2 size={18} className="shrink-0 text-emerald-500" /> : <LockKeyhole size={17} className="shrink-0 text-slate-400" />}</div>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{achievement.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-white/10"><span className={`font-black ${isEarned ? "text-emerald-600" : "text-violet-600"}`}>{isEarned ? "UNLOCKED" : "LOCKED"}</span><span className="font-black text-slate-400">+{achievement.points || 0} XP</span></div>
                </article>
              );
            })}
          </div>
          {!definitions.length && <div className="nx-card p-10 text-center text-sm text-slate-500">No achievement definitions are available yet.</div>}
        </section>
      </div>
    </div>
  );
}

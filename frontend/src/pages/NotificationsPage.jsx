import { useEffect, useState } from "react";
import { Bell, CheckCheck, Inbox, RefreshCw, Sparkles } from "lucide-react";
import { gamificationService } from "../services";

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

export default function NotificationsPage() {
  const [data, setData] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true); setError("");
    try {
      const response = await gamificationService.getNotifications();
      const payload = unwrap(response);
      const rows = Array.isArray(payload) ? payload : payload?.items || [];
      setData(rows);
      setUnread(Number(response?.data?.unread ?? payload?.unread ?? rows.filter((n) => !n.read).length) || 0);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Could not load your notification inbox.");
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const mark = async (id) => {
    if (busy) return;
    setBusy(true);
    try { await gamificationService.markNotificationRead(id); await load(); }
    catch (err) { setError(err?.response?.data?.message || "Could not update this notification."); }
    finally { setBusy(false); }
  };

  const markAll = async () => {
    if (busy || unread === 0) return;
    setBusy(true);
    try { await gamificationService.markAllNotificationsRead(); await load(); }
    catch (err) { setError(err?.response?.data?.message || "Could not mark notifications as read."); }
    finally { setBusy(false); }
  };

  return (
    <div className="nx-page pb-14">
      <div className="mx-auto max-w-5xl px-4 pt-7 sm:px-6 lg:px-8">
        <section className="nx-hero overflow-hidden">
          <div className="relative z-10 flex flex-col justify-between gap-6 px-6 py-8 sm:px-10 md:flex-row md:items-end">
            <div><span className="nx-chip bg-white/10 text-cyan-100 ring-1 ring-white/15"><Bell size={14} /> QUEST FEED</span><h1 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl">Your campus signal center.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Level-ups, invitations, event updates and important campus actions land here.</p></div>
            <div className="rounded-3xl border border-white/15 bg-black/20 px-6 py-5 text-white backdrop-blur"><p className="text-xs font-black uppercase tracking-widest text-cyan-200">Unread</p><p className="mt-1 text-4xl font-black">{unread}</p></div>
          </div>
        </section>

        <div className="mt-6 flex items-center justify-between gap-4"><div><p className="nx-section-label">Inbox</p><h2 className="nx-section-title">Recent activity</h2></div>{unread > 0 && <button disabled={busy} onClick={markAll} className="nx-btn-secondary disabled:opacity-50"><CheckCheck size={16} /> Mark all read</button>}</div>

        {error && <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700"><span>{error}</span><button type="button" onClick={load} className="underline">Retry</button></div>}

        {loading ? (
          <div className="nx-card mt-5 p-8 text-center"><Sparkles className="mx-auto animate-pulse text-violet-500" /><p className="mt-3 font-bold">Scanning your campus feed…</p></div>
        ) : data.length === 0 ? (
          <div className="nx-card mt-5 p-12 text-center"><div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300"><Inbox /></div><h3 className="mt-5 text-lg font-black">You're all caught up.</h3><p className="mt-2 text-sm text-slate-500">New quest rewards and campus updates will appear here.</p></div>
        ) : (
          <div className="mt-5 space-y-3">
            {data.map((notification) => {
              const unreadItem = !notification.read;
              return <button key={notification._id} type="button" onClick={() => unreadItem && mark(notification._id)} className={`nx-card w-full p-5 text-left ${unreadItem ? "ring-1 ring-violet-200 dark:ring-violet-400/20" : "opacity-90"}`}>
                <div className="flex items-start gap-4"><div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${unreadItem ? "bg-violet-100 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300" : "bg-slate-100 text-slate-500 dark:bg-white/5"}`}><Bell size={18} /></div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-4"><h3 className="font-black">{notification.title}</h3>{unreadItem && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-violet-500 shadow-[0_0_0_4px_rgba(139,92,246,.12)]" />}</div><p className="mt-1 text-sm leading-6 text-slate-500">{notification.message}</p><p className="mt-3 text-xs font-bold text-slate-400">{notification.createdAt ? new Date(notification.createdAt).toLocaleString() : "Recent"}</p></div></div>
              </button>;
            })}
          </div>
        )}

        {busy && <div className="fixed bottom-5 right-5 z-[120] rounded-full border border-violet-200 bg-white/95 px-4 py-2 text-xs font-black text-violet-700 shadow-xl backdrop-blur dark:border-violet-400/20 dark:bg-slate-900/95 dark:text-violet-200"><RefreshCw size={13} className="mr-2 inline animate-spin" />Syncing</div>}
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Plus, RefreshCw, Sparkles, Trophy } from "lucide-react";
import { visionService } from "../services";

const types = ["internship", "certificate", "achievement", "competition", "leadership", "workshop"];
const emptyForm = { type: "achievement", title: "", organization: "", description: "", credentialUrl: "", skills: "" };
const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

export default function WalletPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await visionService.getWallet();
      const payload = unwrap(response);
      const rows = Array.isArray(payload) ? payload : payload?.items || [];
      setItems(rows);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Could not load your career wallet.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const add = async () => {
    if (!form.title.trim() || saving) return;
    setSaving(true); setError("");
    try {
      await visionService.addWallet({ ...form, title: form.title.trim(), skills: form.skills.split(",").map((x) => x.trim()).filter(Boolean) });
      setForm(emptyForm);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Could not add this milestone.");
    } finally { setSaving(false); }
  };

  return (
    <div className="nx-page pb-14">
      <div className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 lg:px-8">
        <section className="nx-hero overflow-hidden">
          <div className="relative z-10 flex flex-col justify-between gap-6 px-6 py-9 sm:px-10 md:flex-row md:items-end">
            <div><span className="nx-chip bg-white/10 text-cyan-100 ring-1 ring-white/15"><Sparkles size={14} /> CAREER INVENTORY</span><h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">Your proof of progress.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">Collect internships, achievements, leadership and certificates into one game-like career inventory.</p></div>
            <div className="rounded-3xl border border-white/15 bg-black/20 px-6 py-5 text-white backdrop-blur"><p className="text-xs font-black uppercase tracking-widest text-cyan-200">Inventory</p><p className="mt-1 text-4xl font-black">{items.length}</p><p className="text-xs text-slate-300">milestones collected</p></div>
          </div>
        </section>

        {error && <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700"><span>{error}</span><button type="button" onClick={load} className="underline">Retry</button></div>}

        <div className="mt-6 grid gap-5 lg:grid-cols-[.72fr_1.28fr]">
          <section className="nx-card p-5"><div className="mb-5 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300"><Plus size={19} /></div><div><h2 className="text-xl font-black">Add milestone</h2><p className="text-xs text-slate-500">Turn another real-world win into your NEXORA profile.</p></div></div><div className="space-y-3">
            <label className="block text-xs font-black uppercase tracking-wider text-slate-400">Type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-white/10 dark:bg-slate-900 dark:text-white">{types.map((type) => <option key={type}>{type}</option>)}</select></label>
            {[["title", "Title"], ["organization", "Organization"], ["credentialUrl", "Credential URL (optional)"], ["skills", "Skills, comma separated"]].map(([key, placeholder]) => <input key={key} placeholder={placeholder} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-white/10 dark:bg-slate-900 dark:text-white" />)}
            <textarea placeholder="Description" rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-white/10 dark:bg-slate-900 dark:text-white" />
            <button disabled={!form.title.trim() || saving} onClick={add} className="nx-btn-primary w-full disabled:opacity-50">{saving ? <><RefreshCw size={16} className="animate-spin" /> Saving…</> : <><Plus size={16} /> Add to wallet</>}</button>
          </div></section>

          <section className="nx-card p-5"><div className="mb-5 flex items-center justify-between"><div><p className="nx-section-label">Collected proof</p><h2 className="mt-1 text-xl font-black">Milestone vault</h2><p className="mt-1 text-xs text-slate-500">Every item strengthens your campus-to-career story.</p></div><Trophy className="text-amber-500" /></div>
            {loading ? <div className="py-12 text-center text-sm font-bold text-slate-400"><RefreshCw className="mx-auto animate-spin" /><p className="mt-3">Loading your inventory…</p></div> : items.length ? <div className="grid gap-3 md:grid-cols-2">{items.map((item) => <article key={item._id} className="rounded-2xl border border-slate-100 p-4 transition hover:-translate-y-0.5 hover:border-violet-200 dark:border-white/10"><div className="flex gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10"><BadgeCheck size={19} /></div><div className="min-w-0"><p className="font-black">{item.title}</p><p className="text-xs text-slate-500">{item.organization || "Self reported"}</p><span className="mt-2 inline-flex rounded-full bg-slate-100 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:bg-white/5">{item.type}</span></div></div>{item.description && <p className="mt-3 text-sm leading-6 text-slate-500">{item.description}</p>}</article>)}</div> : <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center text-sm font-bold text-slate-400">Your wallet is empty. Add your first milestone.</div>}
          </section>
        </div>
      </div>
    </div>
  );
}

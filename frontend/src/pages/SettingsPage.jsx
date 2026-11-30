import { cloneElement, useEffect, useMemo, useState } from "react";
import { Bell, Check, Eye, Globe2, Lock, Monitor, Moon, Save, Shield, Smartphone, Sun, UserRound, X } from "lucide-react";
import { useAuth } from "../context";
import { settingsService } from "../services";

const Toggle = ({ checked, onChange, disabled }) => (
  <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={onChange}
    className={`relative h-7 w-12 rounded-full transition ${checked ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"} disabled:cursor-not-allowed disabled:opacity-50`}>
    <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-6" : "left-1"}`} />
  </button>
);

const Row = ({ icon: Icon, title, description, children }) => (
  <div className="flex items-center justify-between gap-5 px-5 py-4">
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300"><Icon size={18} /></div>
      <div><p className="font-semibold text-slate-900 dark:text-white">{title}</p><p className="text-sm text-slate-500 dark:text-slate-400">{description}</p></div>
    </div>
    {children}
  </div>
);

const SettingsPage = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState(null);
  const [active, setActive] = useState("notifications");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => { (async () => { try { const r = await settingsService.getUserSettings(); setSettings(r.data); } catch (e) { setMessage({ type: "error", text: e.message }); } finally { setLoading(false); } })(); }, []);
  const patch = (path, value) => setSettings(prev => { const next = structuredClone(prev); let cur = next; path.slice(0, -1).forEach(k => { cur[k] ??= {}; cur = cur[k]; }); cur[path.at(-1)] = value; return next; });
  const save = async () => { try { setSaving(true); const r = await settingsService.updateUserSettings(settings); setSettings(r.data); setMessage({ type: "success", text: "Your preferences are saved to NEXORA." }); } catch (e) { setMessage({ type: "error", text: e.message }); } finally { setSaving(false); setTimeout(() => setMessage(null), 3500); } };
  const completeness = useMemo(() => settings ? [settings.notification?.email, settings.notification?.push, settings.eventReminders, settings.registrationUpdates, settings.privacy?.profileVisibility].filter(Boolean).length * 20 : 0, [settings]);

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" /></div>;
  if (!settings) return <div className="mx-auto max-w-4xl p-8 text-center text-red-500">Unable to load settings.</div>;

  const tabs = [["notifications","Notifications",Bell],["privacy","Privacy",Shield],["preferences","Preferences",Monitor]];
  return <div className="nx-page pb-12">
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-6 py-7 text-white">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-indigo-100">NEXORA Control Center</p><h1 className="mt-1 text-3xl font-black">Settings</h1><p className="mt-1 text-sm text-indigo-100">Personalize your campus experience, privacy and notifications.</p></div><div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur"><p className="text-xs text-indigo-100">Preference health</p><p className="text-2xl font-black">{completeness}%</p></div></div>
        </div>
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 p-2 dark:border-slate-800">{tabs.map(([id,label,Icon]) => <button key={id} onClick={() => setActive(id)} className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${active===id ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300" : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"}`}><Icon size={16}/>{label}</button>)}</div>
      </div>

      {message && <div className={`mb-5 flex items-center gap-3 rounded-2xl border px-4 py-3 ${message.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300" : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"}`}><span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/70">{message.type === "success" ? <Check size={16}/> : <X size={16}/>}</span>{message.text}</div>}

      <div className="nx-card overflow-hidden dark:bg-slate-900 dark:border-slate-800">
        {active === "notifications" && <><div className="border-b border-slate-200 px-5 py-5 dark:border-slate-800"><h2 className="text-xl font-black text-slate-900 dark:text-white">Notification Center</h2><p className="text-sm text-slate-500 dark:text-slate-400">Choose exactly how NEXORA keeps you informed.</p></div><div className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row icon={Bell} title="Email notifications" description="Account, event and important platform updates"><Toggle checked={settings.notification.email} onChange={() => patch(["notification","email"], !settings.notification.email)} /></Row>
          <Row icon={Smartphone} title="Push notifications" description="Real-time alerts on supported devices"><Toggle checked={settings.notification.push} onChange={() => patch(["notification","push"], !settings.notification.push)} /></Row>
          <Row icon={Smartphone} title="SMS notifications" description="Use SMS for critical campus alerts"><Toggle checked={settings.notification.sms} onChange={() => patch(["notification","sms"], !settings.notification.sms)} /></Row>
          <Row icon={Bell} title="Event reminders" description="Reminders before registered events"><Toggle checked={settings.eventReminders} onChange={() => patch(["eventReminders"], !settings.eventReminders)} /></Row>
          <Row icon={Bell} title="Registration updates" description="Changes to registrations, waitlists and approvals"><Toggle checked={settings.registrationUpdates} onChange={() => patch(["registrationUpdates"], !settings.registrationUpdates)} /></Row>
          <Row icon={Check} title="Certificate notifications" description="Alert when certificates become available"><Toggle checked={settings.certificateNotifications} onChange={() => patch(["certificateNotifications"], !settings.certificateNotifications)} /></Row>
          <div className="px-5 py-5"><label className="text-sm font-bold text-slate-800 dark:text-slate-200">Notification digest</label><select value={settings.notification.digest} onChange={e => patch(["notification","digest"], e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white sm:max-w-sm"><option value="instant">Instant</option><option value="daily">Daily summary</option><option value="weekly">Weekly summary</option><option value="off">Off</option></select></div>
        </div></>}
        {active === "privacy" && <><div className="border-b border-slate-200 px-5 py-5 dark:border-slate-800"><h2 className="text-xl font-black text-slate-900 dark:text-white">Privacy & Visibility</h2><p className="text-sm text-slate-500 dark:text-slate-400">Control what other campus users can discover.</p></div><div className="divide-y divide-slate-100 dark:divide-slate-800"><Row icon={Eye} title="Profile visibility" description="Allow authorized campus users to view your profile"><Toggle checked={settings.privacy.profileVisibility} onChange={() => patch(["privacy","profileVisibility"], !settings.privacy.profileVisibility)} /></Row><Row icon={Eye} title="Event participation" description="Show your participation history on eligible campus surfaces"><Toggle checked={settings.privacy.eventParticipation} onChange={() => patch(["privacy","eventParticipation"], !settings.privacy.eventParticipation)} /></Row><Row icon={Globe2} title="Public portfolio" description="Allow your portfolio to be opened through its public link"><Toggle checked={settings.privacy.publicPortfolio} onChange={() => patch(["privacy","publicPortfolio"], !settings.privacy.publicPortfolio)} /></Row></div></>}
        {active === "preferences" && <><div className="border-b border-slate-200 px-5 py-5 dark:border-slate-800"><h2 className="text-xl font-black text-slate-900 dark:text-white">Experience Preferences</h2><p className="text-sm text-slate-500 dark:text-slate-400">These preferences are stored with your account.</p></div><div className="grid gap-5 p-5 sm:grid-cols-2"><Field label="Theme"><select value={settings.preferences.theme} onChange={e=>patch(["preferences","theme"],e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></Field><Field label="Language"><select value={settings.preferences.language} onChange={e=>patch(["preferences","language"],e.target.value)}><option value="en">English</option><option value="mr">मराठी</option><option value="hi">हिन्दी</option></select></Field><Field label="Timezone"><input value={settings.preferences.timezone} onChange={e=>patch(["preferences","timezone"],e.target.value)} placeholder="Asia/Kolkata" /></Field><div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 dark:border-slate-700"><div><p className="font-bold text-slate-900 dark:text-white">Compact mode</p><p className="text-sm text-slate-500 dark:text-slate-400">Use tighter spacing across supported screens.</p></div><Toggle checked={settings.preferences.compactMode} onChange={()=>patch(["preferences","compactMode"],!settings.preferences.compactMode)} /></div></div></>}
      </div>
      <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold text-slate-900 dark:text-white">Signed in as {user?.email}</p><p className="text-xs text-slate-500 dark:text-slate-400">Last saved: {settings.updatedAt ? new Date(settings.updatedAt).toLocaleString() : "Not yet"}</p></div><button onClick={save} disabled={saving} className="nx-btn-primary disabled:opacity-60"><Save size={17}/>{saving ? "Saving…" : "Save Preferences"}</button></div>
    </div>
  </div>;
};
const Field=({label,children})=><label className="block"><span className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">{label}</span>{cloneElement(children,{className:`w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white ${children.props.className||""}`})}</label>;
export default SettingsPage;

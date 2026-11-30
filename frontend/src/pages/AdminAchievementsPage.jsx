import { useEffect, useMemo, useState } from "react";
import {
  Award,
  Edit3,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  Archive,
} from "lucide-react";
import { adminService, gamificationService } from "../services";

const unwrap = (response, fallback = []) => {
  const value = response?.data?.data ?? response?.data ?? response;

  return Array.isArray(value) ? value : fallback;
};

const emptyForm = {
  key: "",
  name: "",
  description: "",
  icon: "🏆",
  points: 50,
  active: true,
};

const emptyAwardForm = {
  userId: "",
  achievementKey: "",
  note: "",
};

export default function AdminAchievementsPage() {
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [awardForm, setAwardForm] = useState(emptyAwardForm);

  const [editingId, setEditingId] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const activeItems = useMemo(
    () => items.filter((item) => item?.active),
    [items]
  );

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const [achievementResponse, userResponse] = await Promise.all([
        gamificationService.adminListAchievements(),
        adminService.getAllUsers({
          page: 1,
          limit: 100,
        }),
      ]);

      setItems(unwrap(achievementResponse));
      setUsers(unwrap(userResponse));
    } catch (e) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Could not load achievement administration."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (event) => {
    event.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const wasEditing = Boolean(editingId);

      if (wasEditing) {
        await gamificationService.adminUpdateAchievement(
          editingId,
          form
        );
      } else {
        await gamificationService.adminCreateAchievement(form);
      }

      setForm(emptyForm);
      setEditingId("");

      setMessage(
        wasEditing
          ? "Achievement updated successfully."
          : "Achievement created successfully."
      );

      await load();
    } catch (e) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Could not save achievement."
      );
    } finally {
      setBusy(false);
    }
  };

  const edit = (item) => {
    setEditingId(item?._id || "");

    setForm({
      key: item?.key || "",
      name: item?.name || "",
      description: item?.description || "",
      icon: item?.icon || "🏆",
      points: Number(item?.points ?? 0),
      active: item?.active !== false,
    });

    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const archive = async (id) => {
    if (!id) return;

    const confirmed = window.confirm(
      "Archive this achievement? Existing awards will remain in user history."
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await gamificationService.adminArchiveAchievement(id);

      setMessage("Achievement archived successfully.");

      await load();
    } catch (e) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Could not archive achievement."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAward = async (event) => {
    event.preventDefault();

    if (!awardForm.userId || !awardForm.achievementKey) {
      setError("Please select both a user and an achievement.");
      setMessage("");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await gamificationService.adminAwardAchievement(
        awardForm.userId,
        awardForm.achievementKey,
        awardForm.note
      );

      setMessage("Achievement awarded successfully.");

      setAwardForm((previous) => ({
        ...previous,
        note: "",
      }));
    } catch (e) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Could not award achievement."
      );
    } finally {
      setBusy(false);
    }
  };

  const cancelEdit = () => {
    setEditingId("");
    setForm(emptyForm);
    setError("");
    setMessage("");
  };

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateAwardForm = (field, value) => {
    setAwardForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <div className="nx-page min-h-screen pb-14">
      {/* =========================================================
          HERO
      ========================================================== */}
      <div className="nx-hero mx-auto mb-7 max-w-7xl overflow-hidden">
        <div className="relative z-10 px-6 py-8 sm:px-10 lg:py-10">
          <span className="nx-chip inline-flex items-center gap-2 bg-white/10 text-cyan-100 ring-1 ring-white/15">
            <ShieldCheck size={14} />
            ADMIN REPUTATION CONTROL
          </span>

          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Achievement Operations
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200 sm:text-base">
            Create achievement definitions, update rewards, archive outdated
            badges, and award verified achievements to users.
          </p>

          {/* Stats */}
          <div className="mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Total
              </p>

              <p className="mt-1 text-2xl font-black text-white">
                {items.length}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Active
              </p>

              <p className="mt-1 text-2xl font-black text-emerald-300">
                {activeItems.length}
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur sm:col-span-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Users
              </p>

              <p className="mt-1 text-2xl font-black text-cyan-300">
                {users.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          MAIN CONTENT
      ========================================================== */}
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[minmax(320px,0.8fr)_minmax(0,1.2fr)]">
        {/* =======================================================
            LEFT COLUMN
        ======================================================== */}
        <div className="space-y-5">
          {/* =====================================================
              CREATE / EDIT ACHIEVEMENT
          ====================================================== */}
          <section className="nx-card p-5">
            <div className="mb-5 flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
                {editingId ? (
                  <Edit3 size={20} />
                ) : (
                  <Plus size={20} />
                )}
              </div>

              <div className="min-w-0">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {editingId
                    ? "Edit achievement"
                    : "Create achievement"}
                </h2>

                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Definitions power the participant achievement vault.
                </p>
              </div>
            </div>

            <form onSubmit={save} className="space-y-4">
              {/* Key */}
              <div>
                <label className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Achievement key
                </label>

                <input
                  value={form.key}
                  disabled={Boolean(editingId)}
                  onChange={(e) =>
                    updateForm("key", e.target.value)
                  }
                  placeholder="ACHIEVEMENT_KEY"
                  className="nx-input w-full disabled:cursor-not-allowed disabled:opacity-60"
                  required
                />
              </div>

              {/* Name */}
              <div>
                <label className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Name
                </label>

                <input
                  value={form.name}
                  onChange={(e) =>
                    updateForm("name", e.target.value)
                  }
                  placeholder="Achievement name"
                  className="nx-input w-full"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    updateForm("description", e.target.value)
                  }
                  placeholder="What unlocks this achievement?"
                  className="nx-input min-h-28 w-full resize-y"
                  required
                />
              </div>

              {/* Icon + Points */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Icon
                  </label>

                  <input
                    value={form.icon}
                    onChange={(e) =>
                      updateForm("icon", e.target.value)
                    }
                    placeholder="🏆"
                    className="nx-input w-full"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    XP points
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={form.points}
                    onChange={(e) =>
                      updateForm(
                        "points",
                        Number(e.target.value)
                      )
                    }
                    placeholder="50"
                    className="nx-input w-full"
                  />
                </div>
              </div>

              {/* Active */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold dark:border-white/10 dark:bg-white/[0.03]">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) =>
                    updateForm("active", e.target.checked)
                  }
                  className="h-4 w-4 rounded"
                />

                <span className="text-slate-700 dark:text-slate-200">
                  Active achievement
                </span>
              </label>

              {/* Buttons */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  disabled={busy}
                  className="nx-btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy ? (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Award size={16} />
                  )}

                  {editingId ? "Update achievement" : "Create achievement"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    disabled={busy}
                    className="nx-btn-secondary"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* =====================================================
              AWARD ACHIEVEMENT
          ====================================================== */}
          <section className="nx-card p-5">
            <div className="mb-5 flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                <UserPlus size={20} />
              </div>

              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Award to user
                </h2>

                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Manual awards are audited and idempotent.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleAward}
              className="space-y-4"
            >
              {/* User */}
              <div>
                <label className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  User
                </label>

                <select
                  value={awardForm.userId}
                  onChange={(e) =>
                    updateAwardForm(
                      "userId",
                      e.target.value
                    )
                  }
                  className="nx-input w-full"
                  required
                >
                  <option value="">
                    Select user
                  </option>

                  {users.map((user) => (
                    <option
                      key={user._id}
                      value={user._id}
                    >
                      {user.firstName || ""}{" "}
                      {user.lastName || ""}{" "}
                      {user.email
                        ? `· ${user.email}`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Achievement */}
              <div>
                <label className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Achievement
                </label>

                <select
                  value={awardForm.achievementKey}
                  onChange={(e) =>
                    updateAwardForm(
                      "achievementKey",
                      e.target.value
                    )
                  }
                  className="nx-input w-full"
                  required
                >
                  <option value="">
                    Select achievement
                  </option>

                  {activeItems.map((achievement) => (
                    <option
                      key={achievement.key}
                      value={achievement.key}
                    >
                      {achievement.icon || "🏆"}{" "}
                      {achievement.name} · +
                      {achievement.points ?? 0} XP
                    </option>
                  ))}
                </select>
              </div>

              {/* Note */}
              <div>
                <label className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Audit note
                </label>

                <input
                  value={awardForm.note}
                  onChange={(e) =>
                    updateAwardForm(
                      "note",
                      e.target.value
                    )
                  }
                  placeholder="Optional reason / audit note"
                  className="nx-input w-full"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="nx-btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? (
                  <RefreshCw
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <UserPlus size={16} />
                )}

                Award achievement
              </button>
            </form>
          </section>
        </div>

        {/* =======================================================
            RIGHT COLUMN - SCROLLABLE CATALOG
        ======================================================== */}
        <section className="nx-card flex min-h-0 flex-col overflow-hidden p-5 lg:h-[calc(100vh-9rem)] lg:max-h-[850px]">
          {/* Catalog Header */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
                  <Award size={18} />
                </div>

                <h2 className="truncate text-xl font-black text-slate-900 dark:text-white">
                  Achievement catalog
                </h2>
              </div>

              <p className="mt-1 pl-11 text-xs text-slate-500 dark:text-slate-400">
                {items.length} total · {activeItems.length} active
              </p>
            </div>

            <button
              type="button"
              onClick={load}
              disabled={loading || busy}
              title="Refresh achievement catalog"
              className="nx-btn-secondary shrink-0 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={
                  loading ? "animate-spin" : ""
                }
              />

              <span className="hidden sm:inline">
                Refresh
              </span>
            </button>
          </div>

          {/* =====================================================
              SCROLL AREA
          ====================================================== */}
          <div className="min-h-0 flex-1 overflow-y-auto py-4 pr-2">
            {loading ? (
              <div className="flex min-h-[300px] items-center justify-center">
                <div className="flex flex-col items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-50 dark:bg-violet-500/10">
                    <RefreshCw
                      size={25}
                      className="animate-spin text-violet-600 dark:text-violet-300"
                    />
                  </div>

                  <span>
                    Loading achievement catalog…
                  </span>
                </div>
              </div>
            ) : items.length ? (
              <div className="space-y-3">
                {items.map((item) => (
                  <article
                    key={item._id}
                    className="group rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-violet-400/30"
                  >
                    <div className="flex items-start gap-3">
                      {/* Achievement Icon */}
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-violet-50 text-2xl ring-1 ring-violet-100 dark:bg-violet-500/10 dark:ring-violet-400/10">
                        {item.icon || "🏆"}
                      </div>

                      {/* Achievement Content */}
                      <div className="min-w-0 flex-1">
                        {/* Name + Status */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="truncate font-black text-slate-900 dark:text-white">
                              {item.name ||
                                "Unnamed achievement"}
                            </h3>

                            <p className="mt-0.5 truncate text-[10px] font-black uppercase tracking-wider text-slate-400">
                              {item.key || "NO_KEY"}
                            </p>
                          </div>

                          {/* Status */}
                          <span
                            className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-black ${
                              item.active
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                                : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400"
                            }`}
                          >
                            <span
                              className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                                item.active
                                  ? "bg-emerald-500"
                                  : "bg-slate-400"
                              }`}
                            />

                            {item.active
                              ? "Active"
                              : "Archived"}
                          </span>
                        </div>

                        {/* XP */}
                        <div className="mt-2 inline-flex items-center rounded-lg bg-amber-50 px-2 py-1 text-xs font-black text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                          ⭐ +{item.points ?? 0} XP
                        </div>

                        {/* Description */}
                        <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-500 dark:text-slate-400">
                          {item.description ||
                            "No description available."}
                        </p>

                        {/* Actions */}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              edit(item)
                            }
                            disabled={busy}
                            className="nx-btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Edit3 size={14} />
                            Edit
                          </button>

                          {item.active && (
                            <button
                              type="button"
                              onClick={() =>
                                archive(item._id)
                              }
                              disabled={busy}
                              className="nx-btn-secondary text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Archive size={14} />
                              Archive
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="flex min-h-[350px] flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
                  <Award size={30} />
                </div>

                <h3 className="font-black text-slate-900 dark:text-white">
                  No achievements found
                </h3>

                <p className="mt-1 max-w-xs text-sm leading-5 text-slate-500 dark:text-slate-400">
                  Create your first achievement using
                  the form on the left.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* =========================================================
          MESSAGE / ERROR TOAST
      ========================================================== */}
      {(message || error) && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border p-4 text-sm font-bold shadow-2xl backdrop-blur ${
            error
              ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
              : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                error
                  ? "bg-rose-500"
                  : "bg-emerald-500"
              }`}
            />

            <p>{error || message}</p>
          </div>
        </div>
      )}
    </div>
  );
}
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Flame,
  Gamepad2,
  Gem,
  Medal,
  RefreshCw,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { gamificationService } from "../services";

/* =========================================================
   CONSTANTS
========================================================= */

const DEFAULT_PROFILE = {
  xp: 0,
  level: 1,
  progress: 0,
  nextLevelXP: 100,
  currentLevelXP: 0,
  rank: 0,
  streak: 0,
  coins: 0,
  achievementCount: 0,
  quests: [],
  achievements: [],
};

const XP_PER_LEVEL = 100;

/* =========================================================
   RESPONSE HELPERS
========================================================= */

const isObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value);

const toNumber = (value, fallback = 0) => {
  if (typeof value === "string" && value.trim() === "") {
    return fallback;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
};

const positiveNumber = (value, fallback = 0) =>
  Math.max(0, toNumber(value, fallback));

const clamp = (value, min, max) =>
  Math.min(Math.max(value, min), max);

const firstArray = (...values) => {
  for (const value of values) {
    if (Array.isArray(value)) {
      return value;
    }
  }

  return [];
};

/**
 * Extract a useful object from common Axios/API wrappers.
 */
const unwrapObject = (response) => {
  if (!response) {
    return null;
  }

  const candidates = [
    response?.data?.data,
    response?.data?.profile,
    response?.data?.result,
    response?.data?.user,
    response?.profile,
    response?.result,
    response,
  ];

  for (const value of candidates) {
    if (isObject(value)) {
      return value;
    }
  }

  return null;
};

/**
 * Extract arrays from common API response structures.
 */
const unwrapArray = (response) => {
  if (!response) {
    return [];
  }

  return firstArray(
    response?.data?.data?.items,
    response?.data?.data?.rows,
    response?.data?.data?.results,
    response?.data?.data?.leaderboard,
    response?.data?.data?.quests,
    response?.data?.data?.achievements,

    response?.data?.items,
    response?.data?.rows,
    response?.data?.results,
    response?.data?.leaderboard,
    response?.data?.quests,
    response?.data?.achievements,

    response?.items,
    response?.rows,
    response?.results,
    response?.leaderboard,
    response?.quests,
    response?.achievements,

    response?.data,
    response
  );
};

const getErrorMessage = (
  error,
  fallback = "Something went wrong."
) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
};

/* =========================================================
   USER HELPERS
========================================================= */

const getUserObject = (row) => {
  if (!row) {
    return null;
  }

  if (isObject(row.user)) {
    return row.user;
  }

  if (isObject(row.player)) {
    return row.player;
  }

  if (isObject(row.participant)) {
    return row.participant;
  }

  if (isObject(row.userId)) {
    return row.userId;
  }

  return null;
};

const getUserName = (user, fallback = "Player") => {
  if (!user) {
    return fallback;
  }

  if (typeof user === "string") {
    return user;
  }

  const firstName =
    user.firstName ||
    user.firstname ||
    user.first_name ||
    "";

  const lastName =
    user.lastName ||
    user.lastname ||
    user.last_name ||
    "";

  const fullName =
    `${firstName} ${lastName}`.trim();

  return (
    fullName ||
    user.name ||
    user.username ||
    user.displayName ||
    user.email ||
    fallback
  );
};

/* =========================================================
   GAMIFICATION CALCULATIONS
========================================================= */

/**
 * Flexible XP calculation.
 *
 * Supported backend formats:
 *
 * level:
 * 1
 *
 * or:
 * xpToNextLevel
 * nextLevelXP
 * currentLevelXP
 * progress
 */
const calculateLevelData = (profile) => {
  const xp = positiveNumber(profile.xp);

  let level = Math.max(
    1,
    Math.floor(
      toNumber(profile.level, 0)
    )
  );

  if (!profile.level) {
    level = Math.max(
      1,
      Math.floor(xp / XP_PER_LEVEL) + 1
    );
  }

  const explicitCurrentXP = toNumber(
    profile.currentLevelXP,
    NaN
  );

  const explicitNextXP = toNumber(
    profile.nextLevelXP,
    NaN
  );

  let currentLevelXP;
  let nextLevelXP;

  if (
    Number.isFinite(explicitCurrentXP) &&
    Number.isFinite(explicitNextXP) &&
    explicitNextXP > 0
  ) {
    currentLevelXP = Math.max(
      0,
      explicitCurrentXP
    );

    nextLevelXP = Math.max(
      currentLevelXP + 1,
      explicitNextXP
    );
  } else {
    const xpWithinLevel =
      xp % XP_PER_LEVEL;

    currentLevelXP =
      xpWithinLevel;

    nextLevelXP =
      XP_PER_LEVEL;
  }

  let progress;

  if (profile.progress !== undefined) {
    progress = clamp(
      toNumber(profile.progress),
      0,
      100
    );
  } else if (
    profile.progressPercentage !== undefined
  ) {
    progress = clamp(
      toNumber(profile.progressPercentage),
      0,
      100
    );
  } else {
    progress = clamp(
      (currentLevelXP / nextLevelXP) * 100,
      0,
      100
    );
  }

  return {
    level,
    currentLevelXP,
    nextLevelXP,
    progress,
  };
};

/* =========================================================
   QUEST NORMALIZATION
========================================================= */

const normalizeQuest = (quest, index) => {
  if (!isObject(quest)) {
    return {
      id: `quest-${index}`,
      title: "Campus quest",
      description:
        "Complete this activity to earn XP.",
      reward: 0,
      done: false,
    };
  }

  const done =
    quest.done === true ||
    quest.completed === true ||
    quest.isCompleted === true ||
    quest.status === "completed" ||
    quest.status === "COMPLETED";

  return {
    ...quest,

    id:
      quest.id ||
      quest._id ||
      `quest-${index}`,

    title:
      quest.title ||
      quest.name ||
      "Campus quest",

    description:
      quest.description ||
      quest.details ||
      "Complete this activity to earn XP.",

    reward: positiveNumber(
      quest.reward ??
        quest.rewardXP ??
        quest.xp ??
        quest.points
    ),

    done,
  };
};

/* =========================================================
   ACHIEVEMENT NORMALIZATION
========================================================= */

const normalizeAchievements = (
  achievements
) => {
  if (!Array.isArray(achievements)) {
    return [];
  }

  return achievements
    .map((achievement) => {
      if (typeof achievement === "string") {
        return {
          id: achievement,
          name: achievement,
        };
      }

      if (!isObject(achievement)) {
        return null;
      }

      return {
        ...achievement,

        id:
          achievement.id ||
          achievement._id ||
          achievement.name ||
          achievement.title,

        name:
          achievement.name ||
          achievement.title ||
          achievement.label ||
          "Achievement",
      };
    })
    .filter(Boolean);
};

/* =========================================================
   PROFILE NORMALIZATION
========================================================= */

const normalizeProfile = (
  rawProfile,
  leaderboard = []
) => {
  const source = isObject(rawProfile)
    ? rawProfile
    : {};

  const xp = positiveNumber(
    source.xp ??
      source.totalXP ??
      source.totalXp ??
      source.experience ??
      source.points
  );

  const achievements = normalizeAchievements(
    source.achievements
  );

  const quests = Array.isArray(source.quests)
    ? source.quests.map(normalizeQuest)
    : [];

  const levelData = calculateLevelData({
    ...source,
    xp,
  });

  let rank = positiveNumber(
    source.rank ??
      source.position ??
      source.leaderboardRank
  );

  /**
   * If profile endpoint doesn't return rank,
   * derive it from leaderboard.
   */
  if (!rank && leaderboard.length) {
    const currentUserId =
      source.userId ||
      source._id ||
      source.id;

    const currentIndex =
      leaderboard.findIndex((row) => {
        const rowUser = getUserObject(row);

        const rowId =
          rowUser?._id ||
          rowUser?.id ||
          row?.userId ||
          row?._id ||
          row?.id;

        return (
          currentUserId &&
          rowId &&
          String(currentUserId) ===
            String(rowId)
        );
      });

    if (currentIndex >= 0) {
      rank = currentIndex + 1;
    }
  }

  return {
    ...DEFAULT_PROFILE,
    ...source,

    xp,

    level: levelData.level,

    currentLevelXP:
      levelData.currentLevelXP,

    nextLevelXP:
      levelData.nextLevelXP,

    progress:
      levelData.progress,

    rank,

    streak: positiveNumber(
      source.streak ??
        source.dayStreak ??
        source.currentStreak
    ),

    coins: positiveNumber(
      source.coins ??
        source.campusCoins ??
        source.pointsBalance
    ),

    achievementCount:
      positiveNumber(
        source.achievementCount ??
          source.badgeCount ??
          achievements.length
      ),

    quests,

    achievements,
  };
};

/* =========================================================
   LEADERBOARD NORMALIZATION
========================================================= */

const normalizeLeaderboard = (rows) => {
  if (!Array.isArray(rows)) {
    return [];
  }

  return rows
    .filter(Boolean)
    .map((row, index) => {
      const user =
        getUserObject(row);

      const xp = positiveNumber(
        row?.xp ??
          row?.totalXP ??
          row?.totalXp ??
          row?.score ??
          row?.points
      );

      return {
        ...row,

        id:
          row?._id ||
          row?.id ||
          user?._id ||
          user?.id ||
          `leaderboard-${index}`,

        user,

        name: getUserName(
          user,
          row?.userName ||
            row?.name ||
            "Player"
        ),

        xp,

        level: Math.max(
          1,
          toNumber(
            row?.level,
            Math.floor(
              xp / XP_PER_LEVEL
            ) + 1
          )
        ),

        streak: positiveNumber(
          row?.streak ??
            row?.dayStreak ??
            row?.currentStreak
        ),

        rank: Math.max(
          1,
          toNumber(
            row?.rank,
            index + 1
          )
        ),
      };
    })
    .sort((a, b) => {
      /**
       * Prefer score when ranks are missing.
       */
      if (
        a.rank !== b.rank &&
        a.rank > 0 &&
        b.rank > 0
      ) {
        return a.rank - b.rank;
      }

      return b.xp - a.xp;
    })
    .map((row, index) => ({
      ...row,

      /**
       * Always produce a clean sequential
       * ranking for the UI.
       */
      rank: index + 1,
    }));
};

/* =========================================================
   PAGE
========================================================= */

export default function GamificationPage() {
  const [profile, setProfile] =
    useState(null);

  const [leaderboard, setLeaderboard] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [profileError, setProfileError] =
    useState("");

  const [leaderboardError, setLeaderboardError] =
    useState("");

  /* =======================================================
     LOAD
  ======================================================= */

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setProfileError("");
      setLeaderboardError("");

      try {
        const [
          profileResult,
          leaderboardResult,
        ] = await Promise.allSettled([
          gamificationService.getProfile(),
          gamificationService.getLeaderboard(),
        ]);

        /* -----------------------------------------------
           LEADERBOARD FIRST
           Needed to derive rank.
        ------------------------------------------------ */

        let normalizedLeaderboard = [];

        if (
          leaderboardResult.status ===
          "fulfilled"
        ) {
          const rows = unwrapArray(
            leaderboardResult.value
          );

          normalizedLeaderboard =
            normalizeLeaderboard(rows);

          setLeaderboard(
            normalizedLeaderboard
          );
        } else {
          setLeaderboard([]);
          setLeaderboardError(
            getErrorMessage(
              leaderboardResult.reason,
              "Unable to load campus leaderboard."
            )
          );
        }

        /* -----------------------------------------------
           PROFILE
        ------------------------------------------------ */

        if (
          profileResult.status ===
          "fulfilled"
        ) {
          const rawProfile =
            unwrapObject(
              profileResult.value
            );

          const normalizedProfile =
            normalizeProfile(
              rawProfile,
              normalizedLeaderboard
            );

          setProfile(
            normalizedProfile
          );
        } else {
          setProfile(null);

          setProfileError(
            getErrorMessage(
              profileResult.reason,
              "Could not load your NEXORA game profile."
            )
          );
        }
      } catch (error) {
        console.error(
          "Gamification load error:",
          error
        );

        setProfileError(
          getErrorMessage(
            error,
            "Could not load NEXORA gamification."
          )
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  /* =======================================================
     DERIVED DATA
  ======================================================= */

  const safeProfile = useMemo(
    () =>
      profile ||
      DEFAULT_PROFILE,
    [profile]
  );

  const visibleLeaderboard =
    useMemo(
      () =>
        leaderboard.slice(0, 8),
      [leaderboard]
    );

  const completedQuestCount =
    useMemo(
      () =>
        safeProfile.quests.filter(
          (quest) => quest.done
        ).length,
      [safeProfile.quests]
    );

  const activeQuestCount =
    Math.max(
      0,
      safeProfile.quests.length -
        completedQuestCount
    );

  /* =======================================================
     INITIAL LOADING
  ======================================================= */

  if (loading) {
    return (
      <LoadingState />
    );
  }

  /* =======================================================
     COMPLETE PROFILE FAILURE
  ======================================================= */

  if (
    profileError &&
    !profile
  ) {
    return (
      <ErrorState
        message={profileError}
        onRetry={() => load()}
      />
    );
  }

  /* =======================================================
     MAIN
  ======================================================= */

  return (
    <div className="nx-page min-h-full pb-14">
      {/* ===================================================
          HERO
      =================================================== */}

      <section className="nx-hero mx-auto mb-7 max-w-7xl overflow-hidden">
        <div className="relative z-10 grid gap-8 px-6 py-9 md:grid-cols-[1.4fr_.6fr] sm:px-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-black tracking-wide text-cyan-100 backdrop-blur">
              <Gamepad2 size={14} />
              NEXORA QUEST MODE
            </div>

            <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">
              Turn campus life into a game.
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200 sm:text-base">
              Every registration, check-in,
              achievement and contribution builds
              your XP, level, streak and campus
              reputation.
            </p>

            {profileError && (
              <InlineWarning
                message={profileError}
              />
            )}

            {leaderboardError && (
              <InlineWarning
                message={leaderboardError}
              />
            )}
          </div>

          {/* RANK */}

          <div className="rounded-3xl border border-white/15 bg-black/20 p-5 text-white backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-cyan-200">
                  Current rank
                </p>

                <div className="mt-1 text-5xl font-black">
                  {safeProfile.rank > 0
                    ? `#${safeProfile.rank}`
                    : "—"}
                </div>

                <p className="mt-2 text-sm text-slate-300">
                  Level{" "}
                  {safeProfile.level} ·{" "}
                  {safeProfile.xp.toLocaleString()}{" "}
                  XP
                </p>
              </div>

              <button
                type="button"
                onClick={() => load(true)}
                disabled={refreshing}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                title="Refresh"
                aria-label="Refresh gamification"
              >
                <RefreshCw
                  size={16}
                  className={
                    refreshing
                      ? "animate-spin"
                      : ""
                  }
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        {/* =================================================
            STATS
        ================================================= */}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Zap}
            label="XP"
            value={safeProfile.xp.toLocaleString()}
          />

          <StatCard
            icon={Flame}
            label="Day streak"
            value={safeProfile.streak.toLocaleString()}
          />

          <StatCard
            icon={Gem}
            label="Campus coins"
            value={safeProfile.coins.toLocaleString()}
          />

          <StatCard
            icon={Trophy}
            label="Badges"
            value={safeProfile.achievementCount.toLocaleString()}
          />
        </section>

        {/* =================================================
            LEVEL
        ================================================= */}

        <section className="nx-card p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-violet-500">
                Level{" "}
                {safeProfile.level}
              </p>

              <h2 className="mt-1 text-xl font-black sm:text-2xl">
                {safeProfile.nextLevelXP >
                safeProfile.currentLevelXP
                  ? `Next level at ${safeProfile.nextLevelXP.toLocaleString()} XP`
                  : "Keep earning XP to level up"}
              </h2>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
              <Zap size={20} />
            </div>
          </div>

          <div
            className="mt-5 h-4 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={safeProfile.progress}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-600 transition-all duration-700"
              style={{
                width: `${safeProfile.progress}%`,
              }}
            />
          </div>

          <div className="mt-2 flex justify-between text-xs font-bold text-slate-400">
            <span>
              {safeProfile.currentLevelXP.toLocaleString()} XP
            </span>

            <span>
              {Math.round(
                safeProfile.progress
              )}
              %
            </span>

            <span>
              {safeProfile.nextLevelXP.toLocaleString()} XP
            </span>
          </div>
        </section>

        {/* =================================================
            QUESTS + LEADERBOARD
        ================================================= */}

        <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
          {/* QUESTS */}

          <section className="nx-card p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Target
                  className="text-cyan-500"
                  size={22}
                />

                <div>
                  <h2 className="text-2xl font-black">
                    Active quests
                  </h2>

                  <p className="text-xs text-slate-500">
                    {activeQuestCount} active ·{" "}
                    {completedQuestCount} completed
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {safeProfile.quests.map(
                (quest) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                  />
                )
              )}

              {!safeProfile.quests
                .length && (
                <EmptyState
                  icon={Target}
                  title="No active quests"
                  description="New quests will appear here as you participate in NEXORA."
                />
              )}
            </div>
          </section>

          {/* LEADERBOARD */}

          <section className="nx-card p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Medal
                  className="text-amber-500"
                  size={22}
                />

                <div>
                  <h2 className="text-2xl font-black">
                    Campus leaderboard
                  </h2>

                  <p className="text-xs text-slate-500">
                    Top{" "}
                    {Math.min(
                      8,
                      leaderboard.length
                    )}{" "}
                    players
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {visibleLeaderboard.map(
                (row) => (
                  <LeaderboardRow
                    key={row.id}
                    row={row}
                  />
                )
              )}

              {!visibleLeaderboard.length && (
                <EmptyState
                  icon={Medal}
                  title="Leaderboard is empty"
                  description="Be the first player to earn XP and claim the top spot."
                />
              )}
            </div>
          </section>
        </div>

        {/* =================================================
            CTA
        ================================================= */}

        <section className="flex flex-col gap-5 rounded-3xl border border-violet-200 bg-gradient-to-r from-violet-50 to-cyan-50 p-6 dark:border-violet-400/20 dark:from-violet-500/10 dark:to-cyan-500/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-violet-500">
              Keep your run alive
            </p>

            <h2 className="mt-1 text-2xl font-black">
              Your next move is worth XP.
            </h2>

            <p className="mt-1 max-w-xl text-sm text-slate-500">
              Join events, complete quests and
              unlock more campus achievements.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/events"
              className="nx-btn-primary inline-flex items-center gap-2"
            >
              <Target size={16} />
              Find a quest
            </Link>

            <Link
              to="/achievements"
              className="nx-btn-secondary inline-flex items-center gap-2"
            >
              <Trophy size={16} />
              View badges
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  icon: Icon,
  label,
  value,
}) {
  return (
    <div className="nx-card group p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600 transition group-hover:scale-105 dark:bg-violet-500/10 dark:text-violet-300">
        <Icon size={20} />
      </div>

      <p className="mt-4 text-xs font-black uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-3xl font-black">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   QUEST CARD
========================================================= */

function QuestCard({ quest }) {
  return (
    <div
      className={`rounded-2xl border p-4 transition ${
        quest.done
          ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-400/20 dark:bg-emerald-400/5"
          : "border-slate-200 dark:border-white/10"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-black">
            {quest.title}
          </p>

          <p className="mt-1 text-sm leading-5 text-slate-500">
            {quest.description}
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-violet-100 px-2.5 py-1 text-xs font-black text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
          +{quest.reward} XP
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p
          className={`text-xs font-black uppercase tracking-wider ${
            quest.done
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-slate-400"
          }`}
        >
          {quest.done
            ? "✓ Completed"
            : "Quest available"}
        </p>

        {quest.done && (
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            XP earned
          </span>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   LEADERBOARD ROW
========================================================= */

function LeaderboardRow({ row }) {
  const rank = row.rank;

  const medal =
    rank === 1
      ? "🥇"
      : rank === 2
        ? "🥈"
        : rank === 3
          ? "🥉"
          : `#${rank}`;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 transition hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center text-sm font-black">
        {medal}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">
          {row.name}
        </p>

        <p className="text-xs text-slate-400">
          Level {row.level} ·{" "}
          {row.streak} day streak
        </p>
      </div>

      <span className="shrink-0 font-black text-violet-600 dark:text-violet-400">
        {row.xp.toLocaleString()} XP
      </span>
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  icon: Icon,
  title,
  description,
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center dark:border-white/10">
      <Icon
        size={30}
        className="mx-auto text-slate-300 dark:text-slate-600"
      />

      <h3 className="mt-3 font-black">
        {title}
      </h3>

      <p className="mx-auto mt-1 max-w-sm text-sm leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

/* =========================================================
   ERROR STATE
========================================================= */

function ErrorState({
  message,
  onRetry,
}) {
  return (
    <div className="nx-page min-h-full pb-14">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="nx-card p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
            <AlertCircle size={26} />
          </div>

          <h2 className="mt-5 text-xl font-black">
            Quest data unavailable
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            {message}
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="nx-btn-primary mt-6 inline-flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Retry quest
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   INLINE WARNING
========================================================= */

function InlineWarning({ message }) {
  return (
    <div className="mt-4 flex max-w-xl items-start gap-2 rounded-xl border border-amber-300/20 bg-amber-400/10 px-4 py-3 text-xs font-bold text-amber-100">
      <AlertCircle
        size={15}
        className="mt-0.5 shrink-0"
      />

      <span>{message}</span>
    </div>
  );
}

/* =========================================================
   LOADING
========================================================= */

function LoadingState() {
  return (
    <div className="nx-page min-h-full pb-14">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="nx-card p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
            <Sparkles
              size={26}
              className="animate-pulse"
            />
          </div>

          <h2 className="mt-5 text-xl font-black">
            Loading your NEXORA quest...
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Preparing your XP, quests, streak and
            campus ranking.
          </p>

          <div className="mx-auto mt-6 h-2 max-w-xs overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-violet-500" />
          </div>
        </div>
      </div>
    </div>
  );
}